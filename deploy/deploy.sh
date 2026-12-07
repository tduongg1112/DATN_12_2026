#!/usr/bin/env bash
# Đưa bản mới của nhánh main lên production. Chạy trên server, bằng user deploy (deploy/README.md).
#
#   GitHub Actions: ssh deploy@server "<commit sha> [full]"   (khoá của Actions bị ép chạy file này)
#   Chạy tay:       bash /srv/app/deploy/deploy.sh [full]
#
# Mặc định chỉ làm phần có file đổi giữa bản đang chạy và bản mới:
#   ai_service/, model/  → cài lại gói Python khi requirements.txt đổi, khởi động lại datn-ai
#   backend/             → npm ci khi package-lock.json đổi, build, chạy migration, khởi động lại datn-backend
#   frontend/            → npm ci khi package-lock.json đổi, build, khởi động lại datn-frontend
# "full": làm cả 3 phần (kể cả npm ci) dù không có thay đổi.
# Build lỗi thì trả lại bản build cũ. Service nào không qua health check thì dừng và báo lỗi.
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/srv/app}"
BRANCH="${DEPLOY_BRANCH:-main}"
# Khoá chống chạy chồng và bản build cũ để trả lại khi build lỗi. Nằm ngoài repo để build không đọc nhầm.
STATE_DIR="${STATE_DIR:-$HOME/.datn-deploy}"
SUDO="${SUDO:-sudo -n}"
# PyTorch bản chỉ CPU khi requirements.txt đổi phiên bản torch (bản mặc định trên Linux kèm CUDA, nặng vài GB)
export PIP_EXTRA_INDEX_URL="${PIP_EXTRA_INDEX_URL:-https://download.pytorch.org/whl/cpu}"

log() { printf '\n==> %s\n' "$*"; }
fail() {
  printf '\n[LỖI] %s\n' "$*" >&2
  exit 1
}
trap 'printf "\n[LỖI] Lệnh ở dòng %s thất bại: %s\n" "$LINENO" "$BASH_COMMAND" >&2' ERR

cd "$APP_DIR"
mkdir -p "$STATE_DIR"

# ---------- Giai đoạn 1: lấy code mới (chỉ fast-forward) ----------
if [[ "${DATN_DEPLOY_STAGE:-1}" == 1 ]]; then
  TARGET=""
  FULL=0
  # Gọi qua SSH thì tham số nằm trong SSH_ORIGINAL_COMMAND (authorized_keys ép chạy file này).
  read -r -a args <<<"${SSH_ORIGINAL_COMMAND:-$*}"
  for a in "${args[@]}"; do
    if [[ "$a" == full ]]; then
      FULL=1
    elif [[ "$a" =~ ^[0-9a-f]{40}$ ]]; then
      TARGET="$a"
    else
      fail "Tham số không hợp lệ: '$a' (chỉ nhận commit SHA 40 ký tự và 'full')"
    fi
  done

  # Hai lượt deploy không chạy chồng nhau. Khoá được giữ qua lần exec ở cuối giai đoạn này.
  exec 9>"$STATE_DIR/lock"
  flock -w 900 9 || fail "Lượt deploy khác đang chạy quá 15 phút"

  current=$(git branch --show-current)
  [[ "$current" == "$BRANCH" ]] ||
    fail "Server đang ở nhánh '$current', cần '$BRANCH'. Chạy: git -C $APP_DIR switch $BRANCH"
  if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
    git status --short --untracked-files=no
    fail "Có file trong git bị sửa trực tiếp trên server (danh sách ở trên). Đưa thay đổi đó vào repo, hoặc bỏ bằng: git -C $APP_DIR checkout -- <file>"
  fi

  OLD=$(git rev-parse HEAD)
  git fetch --quiet origin "$BRANCH"
  TARGET=${TARGET:-$(git rev-parse "origin/$BRANCH")}
  git merge --ff-only --quiet "$TARGET" ||
    fail "Không fast-forward được tới ${TARGET:0:7}: lịch sử nhánh $BRANCH trên GitHub khác trên server (bị force-push?)"
  NEW=$(git rev-parse HEAD)

  if [[ "$OLD" == "$NEW" && "$FULL" == 0 ]]; then
    log "Server đã ở ${NEW:0:7}, không có gì để làm"
    exit 0
  fi
  log "Code: ${OLD:0:7} → ${NEW:0:7} ($(git log -1 --format=%s))"
  # Chạy tiếp bằng bản script vừa lấy về, để thay đổi trong chính file này có tác dụng ngay lượt này.
  export DATN_DEPLOY_STAGE=2 OLD NEW FULL
  exec bash "$APP_DIR/deploy/deploy.sh"
fi

# ---------- Giai đoạn 2: build và khởi động lại phần có thay đổi ----------
: "${OLD:?}" "${NEW:?}" "${FULL:?}"

# diff_has <đường dẫn>...: giữa bản cũ và bản mới có file nào trong các đường dẫn này đổi không
diff_has() { [[ -n "$(git -C "$APP_DIR" diff --name-only "$OLD" "$NEW" -- "$@")" ]]; }
# changed <đường dẫn>...: phần này cần làm lại (có thay đổi, hoặc đang chạy "full")
changed() { [[ "$FULL" == 1 ]] || diff_has "$@"; }

restart() {
  $SUDO /usr/bin/systemctl restart "datn-$1" ||
    fail "Không khởi động lại được datn-$1. Kiểm tra quyền sudo của user deploy (deploy/README.md, bước 2)"
}

# wait_healthy <service> <url> <số giây tối đa>
wait_healthy() {
  local name=$1 url=$2 limit=$3 waited=0
  until curl -fs -o /dev/null --max-time 5 "$url"; do
    if ((waited >= limit)); then
      journalctl -u "datn-$name" -n 30 --no-pager || true
      fail "datn-$name không trả lời $url sau ${limit}s (log ở trên)"
    fi
    sleep 3
    waited=$((waited + 3))
  done
  echo "datn-$name: OK"
}

# npm_deps <thư mục>: npm ci khi package-lock.json đổi, khi chạy "full" hoặc khi chưa có node_modules
npm_deps() {
  if [[ "$FULL" == 1 || ! -d "$APP_DIR/$1/node_modules" ]] || diff_has "$1/package-lock.json"; then
    (cd "$APP_DIR/$1" && npm ci --no-audit --no-fund)
  fi
}

# backup <thư mục build> <tên bản lưu>: giữ bản build đang chạy (bỏ thư mục cache của Next)
backup() {
  local dest="$STATE_DIR/$2"
  rm -rf "$dest"
  if [[ -d "$1" ]]; then
    mkdir -p "$dest"
    find "$1" -mindepth 1 -maxdepth 1 ! -name cache -exec cp -a {} "$dest/" \;
  fi
}

# restore <thư mục build> <tên bản lưu>: trả lại bản build đã giữ
restore() {
  rm -rf "$1"
  if [[ -d "$STATE_DIR/$2" ]]; then
    mv "$STATE_DIR/$2" "$1"
  fi
}

if changed ai_service model; then
  log "AI service"
  if [[ "$FULL" == 1 ]] || diff_has ai_service/requirements.txt; then
    "$APP_DIR/ai_service/.venv/bin/pip" install --quiet -r "$APP_DIR/ai_service/requirements.txt"
  fi
  restart ai
  # Nạp 7 mô hình và lớp lọc CLIP mất khoảng 10–30 giây
  wait_healthy ai http://127.0.0.1:8000/health 240
fi

if changed backend; then
  log "Backend"
  cd "$APP_DIR/backend"
  npm_deps backend
  backup dist backend-dist
  # migration:run = nest build rồi chạy các migration chưa chạy (đọc backend/.env)
  if ! npm run migration:run; then
    restore dist backend-dist
    fail "Build hoặc migration của backend lỗi. Đã trả lại bản build cũ; backend đang chạy không bị khởi động lại"
  fi
  restart backend
  wait_healthy backend http://127.0.0.1:4000/api/v1/health 90
fi

if changed frontend; then
  log "Frontend"
  cd "$APP_DIR/frontend"
  npm_deps frontend
  backup .next frontend-next
  # next build ghi đè .next của bản đang chạy: trang có thể lỗi trong lúc build (1–3 phút)
  if ! npm run build; then
    restore .next frontend-next
    restart frontend
    fail "Build frontend lỗi. Đã trả lại bản build cũ và khởi động lại frontend"
  fi
  restart frontend
  wait_healthy frontend http://127.0.0.1:3000/ 90
fi

if diff_has data; then
  log "Lưu ý: data/ có thay đổi. Muốn nạp lại danh mục: cd $APP_DIR/backend && npm run seed:real -- --publish"
fi
if diff_has backend/docker-compose.yml; then
  log "Lưu ý: backend/docker-compose.yml có thay đổi. PostgreSQL và Redis không tự khởi động lại; xem lại rồi chạy docker compose up -d trong backend/"
fi
log "Xong: $(git -C "$APP_DIR" log -1 --format='%h %s')"
