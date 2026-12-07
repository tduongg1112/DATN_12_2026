# Triển khai tự động (CI/CD)

Mỗi lần nhánh `main` có commit mới (merge PR hoặc push thẳng), GitHub Actions kiểm tra code rồi tự đưa lên production. Không cần vào server để kéo code, build hay khởi động lại service.

Repo đang public nên file này không ghi IP và cổng SSH của server. Chỗ `<IP>` và `<CỔNG_SSH>` là giá trị thật của server.

## 1. Cách hoạt động

```
PR vào main ──► CI: Backend (lint, build, unit test) · Frontend (lint, typecheck, i18n, build) · AI service (pytest)
                    Báo đỏ ngay trên PR nếu lỗi. Không deploy.

Commit mới trên main ──► CI như trên ──(cả 3 xanh)──► Deploy: SSH vào server, chạy deploy/deploy.sh
                                                         ├─ git fetch, fast-forward tới đúng commit vừa kiểm tra
                                                         ├─ chỉ làm phần có file đổi (bảng dưới)
                                                         └─ chờ từng service trả lời health check
```

| File đổi | `deploy.sh` làm gì |
|---|---|
| `ai_service/`, `model/` | `pip install -r requirements.txt` (chỉ khi file này đổi), khởi động lại `datn-ai`, chờ `:8000/health` (tối đa 4 phút) |
| `backend/` | `npm ci` (chỉ khi `package-lock.json` đổi), `npm run migration:run` (build + chạy migration mới), khởi động lại `datn-backend`, chờ `:4000/api/v1/health` |
| `frontend/` | `npm ci` (chỉ khi `package-lock.json` đổi), `npm run build`, khởi động lại `datn-frontend`, chờ `:3000/` |
| `data/` | Không tự làm. In lời nhắc chạy `npm run seed:real -- --publish` nếu cần |
| `backend/docker-compose.yml` | Không đụng PostgreSQL, Redis. In lời nhắc |
| `docs/` và phần còn lại | Chỉ kéo code về |

An toàn khi lỗi:

- **CI đỏ:** không deploy, production giữ nguyên.
- **Build hoặc migration backend lỗi:** trả lại thư mục `dist` cũ, không khởi động lại backend.
- **Build frontend lỗi:** trả lại `.next` cũ rồi khởi động lại frontend.
- **Service không qua health check:** dừng, in 30 dòng log cuối của service đó vào log của GitHub Actions.
- **Hai lượt deploy liền nhau:** xếp hàng, không chạy chồng.
- **Lượt chạy chậm mang commit cũ:** không làm lùi code.
- **Khoá SSH của GitHub Actions:** server ép khoá này chỉ chạy được `deploy.sh`. Lộ khoá cũng chỉ deploy được commit đã có trên `main`.

Thời gian: CI khoảng 3–5 phút, deploy khoảng 1–5 phút tuỳ phần đổi. Trong lúc build frontend (1–3 phút) trang có thể lỗi tạm; AI service cần khoảng 30 giây để nạp mô hình sau khi khởi động lại.

## 2. Cài đặt lần đầu

### Bước 1. Đưa 2 file lên `main`

Đưa `.github/workflows/ci-cd.yml` và `deploy/` vào `main` (qua PR như mọi thay đổi khác). Ở lần chạy này 3 job CI chạy, job Deploy hiện màu xám (bị bỏ qua) vì chưa bật biến `DEPLOY_ENABLED` ở bước 4. Nếu CI đỏ thì sửa trước khi đi tiếp.

### Bước 2. Chuẩn bị server

SSH vào server bằng user `deploy`:

```bash
ssh -p <CỔNG_SSH> deploy@<IP>
```

Kiểm tra repo:

```bash
cd /srv/app
git remote -v                                # phải là https://github.com/... (repo public, không cần đăng nhập)
git branch --show-current                    # phải là main
git status --short --untracked-files=no      # phải trống
stat -c '%U' /srv/app /srv/app/.git          # phải là deploy
command -v systemctl                         # phải là /usr/bin/systemctl
```

- **Không ở `main`:** `git fetch origin && git switch main`.
- **`git status` có dòng:** đó là file trong git bị sửa tay trên server. Xem bằng `git diff`; muốn giữ thì đưa thay đổi vào repo, không thì bỏ bằng `git checkout -- <file>`. File `.env` không nằm trong git nên không bị ảnh hưởng.
- **Chủ sở hữu không phải `deploy`:** `sudo chown -R deploy:deploy /srv/app`.

Lấy code mới nhất (có `deploy/deploy.sh`):

```bash
git pull --ff-only origin main
```

Cho user `deploy` khởi động lại đúng 3 service mà không cần mật khẩu (chỉ 3 lệnh này, không mở thêm quyền khác):

```bash
sudo tee /etc/sudoers.d/datn-deploy >/dev/null <<'EOF'
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart datn-ai, /usr/bin/systemctl restart datn-backend, /usr/bin/systemctl restart datn-frontend
EOF
sudo chmod 440 /etc/sudoers.d/datn-deploy
sudo visudo -cf /etc/sudoers.d/datn-deploy   # phải in "parsed OK"
sudo -k                                      # quên mật khẩu đã nhập, để thử đúng điều kiện của script
sudo -n /usr/bin/systemctl restart datn-ai && echo "sudo OK"
```

Chạy tay một lượt đầy đủ để chắc script chạy được trên server (khoảng 5 phút, frontend lỗi tạm trong lúc build):

```bash
bash /srv/app/deploy/deploy.sh full
```

Cuối log phải có `datn-ai: OK`, `datn-backend: OK`, `datn-frontend: OK` và `==> Xong: …`.

### Bước 3. Tạo khoá SSH riêng cho GitHub Actions

Trên máy Mac:

```bash
ssh-keygen -t ed25519 -N "" -C "github-actions-datn" -f ~/.ssh/datn_github_actions
cat ~/.ssh/datn_github_actions.pub          # chép dòng này cho bước dưới
```

Trên server (user `deploy`), thêm khoá kèm điều kiện ép lệnh. Thay `ssh-ed25519 AAAA…` bằng nguyên dòng vừa chép:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
echo 'restrict,command="bash /srv/app/deploy/deploy.sh" ssh-ed25519 AAAA… github-actions-datn' >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

Thử từ Mac. Đúng là in `==> Server đã ở xxxxxxx, không có gì để làm` rồi tự ngắt, không vào được shell:

```bash
ssh -i ~/.ssh/datn_github_actions -p <CỔNG_SSH> deploy@<IP>
```

Lấy khoá nhận diện của server (để GitHub Actions chỉ nói chuyện với đúng server này):

```bash
ssh-keyscan -p <CỔNG_SSH> <IP> 2>/dev/null                    # chép toàn bộ kết quả cho DEPLOY_KNOWN_HOSTS
ssh-keyscan -p <CỔNG_SSH> <IP> 2>/dev/null | ssh-keygen -lf -  # vân tay, để đối chiếu
```

Đối chiếu vân tay với kết quả chạy trên server: `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Dòng ED25519 hai bên phải giống nhau.

### Bước 4. Khai báo trên GitHub

Vào repo trên GitHub → **Settings** → **Secrets and variables** → **Actions**.

Tab **Secrets** → **New repository secret**, tạo 5 secret:

| Tên | Giá trị |
|---|---|
| `DEPLOY_HOST` | `<IP>` |
| `DEPLOY_PORT` | `<CỔNG_SSH>` |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_SSH_KEY` | Toàn bộ file `~/.ssh/datn_github_actions` (khoá bí mật, không có đuôi `.pub`), gồm cả dòng `-----BEGIN…` và `-----END…`. Chép bằng `pbcopy < ~/.ssh/datn_github_actions` |
| `DEPLOY_KNOWN_HOSTS` | Kết quả `ssh-keyscan` ở bước 3 |

Tab **Variables** → **New repository variable**: `DEPLOY_ENABLED` = `true`.

### Bước 5. Chạy thử

1. Tab **Actions** → workflow **CI/CD** → **Run workflow** → nhánh `main` → **Run workflow**.
2. Bấm vào lượt chạy, đợi 3 job CI xanh, rồi mở job **Deploy · production** → bước **Chạy deploy/deploy.sh trên server**. Đúng là thấy `Server đã ở …, không có gì để làm` (server đã lên bản mới ở bước 2).
3. Thử thật: sửa một chữ trong `docs/` hoặc một dòng chú thích ở frontend, đưa lên `main`, xem Actions tự chạy và trang web đổi theo.

## 3. Dùng hằng ngày

- **Đưa code lên production:** code trên `tduong-dev` → push → mở PR vào `main` → đợi CI xanh → Merge. Khoảng 5–10 phút sau production chạy bản mới.
- **Xem tiến độ hoặc lỗi:** tab Actions, job **Deploy · production**. Log của bước "Chạy deploy/deploy.sh trên server" là output của script trên server.
- **Build lại toàn bộ** (vd sau khi sửa tay `.env` hoặc server khởi động lại lỗi): **Run workflow** trên `main`, tick ô "Build và khởi động lại cả 3 service". Hoặc trên server: `bash /srv/app/deploy/deploy.sh full`.
- **Tạm dừng tự deploy** (vd trước buổi bảo vệ): đổi biến `DEPLOY_ENABLED` thành `false`. CI vẫn chạy trên PR và `main`; production đứng yên.
- **Quay về bản trước:** `git revert <commit lỗi>` rồi đưa lên `main`, pipeline sẽ deploy bản đã revert. Migration không tự lùi: nếu commit lỗi có migration, chạy thêm trên server `cd /srv/app/backend && npm run migration:revert`.

## 4. Những việc vẫn làm tay trên server

| Việc | Cách làm |
|---|---|
| Đổi `.env` (backend, frontend), biến `Environment=` của unit AI | Sửa trên server rồi chạy `bash /srv/app/deploy/deploy.sh full`. Biến `NEXT_PUBLIC_*` chỉ có tác dụng sau khi build lại frontend |
| Thêm khoá mới vào `.env.example` | Nhớ thêm khoá đó vào `.env` trên server **trước** khi merge, vì backend dừng khi thiếu khoá bắt buộc |
| Sửa unit systemd, Caddyfile | Sửa trên server, `sudo systemctl daemon-reload` hoặc `caddy validate` rồi reload |
| Nạp lại dữ liệu từ `data/` | `cd /srv/app/backend && npm run seed:real -- --publish` |
| Đổi PostgreSQL, Redis (`docker-compose.yml`) | `cd /srv/app/backend && docker compose up -d` |
| Trọng số CLIP (`model/gate/`, ngoài git) | `cd /srv/app/ai_service && .venv/bin/python scripts/fetch_gate_weights.py` |
| Sao lưu CSDL và ảnh `backend/uploads/` | Pipeline không sao lưu |

## 5. Lỗi thường gặp

| Thông báo | Nguyên nhân · cách sửa |
|---|---|
| Job Deploy màu xám (skipped) | Chưa có biến `DEPLOY_ENABLED=true`, hoặc lượt chạy không phải trên `main` |
| `Permission denied (publickey)` | `DEPLOY_SSH_KEY` thiếu dòng BEGIN/END hoặc là file `.pub`; dòng trong `authorized_keys` sai; quyền `~/.ssh` phải 700, `authorized_keys` phải 600 |
| `Host key verification failed` | `DEPLOY_KNOWN_HOSTS` sai hoặc server vừa cài lại. Làm lại phần `ssh-keyscan` ở bước 3 |
| `Connection timed out` hoặc `refused` | Sai `DEPLOY_HOST` hoặc `DEPLOY_PORT`; tường lửa của server hoặc của iNET chặn |
| `Không khởi động lại được datn-…` / `a password is required` | Thiếu file sudoers ở bước 2, hoặc đường dẫn `systemctl` khác `/usr/bin/systemctl` |
| `Server đang ở nhánh '…'` | `git -C /srv/app switch main` |
| `Có file trong git bị sửa trực tiếp trên server` | Xem bước 2, gạch đầu dòng "`git status` có dòng" |
| `Không fast-forward được` | Lịch sử `main` trên GitHub bị viết lại (force-push). Trên server: kiểm tra rồi `git -C /srv/app reset --hard origin/main` |
| `detected dubious ownership` | Repo không thuộc user `deploy`: `sudo chown -R deploy:deploy /srv/app` |
| `datn-… không trả lời … sau …s` | Đọc log in ngay phía trên trong Actions, hoặc trên server `journalctl -u datn-<tên> -n 80 --no-pager` |
| `Killed` khi `npm ci` hoặc `npm run build` | Hết RAM. Kiểm tra swap bằng `free -h`; thêm 2–4 GB swap |
| Bước "Kiểm tra từ Internet" vàng | Server đã báo cả 3 service OK, nhưng GitHub không gọi được tên miền. Mở trang bằng trình duyệt để xác nhận |
