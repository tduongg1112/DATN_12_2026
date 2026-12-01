// Báo chữ tiếng Việt viết thẳng trong component (feature `i18n`, TD-40; fe-coding-rules mục 7).
// Quét `components/` và `app/` (bỏ `app/dev/`, trang kiểm tra chỉ có khi `next dev`), file .ts/.tsx.
// Bỏ dòng chú thích (`//`, `*`, `/*`, `{/*`) và đoạn chú thích cuối dòng. Còn dòng nào có chữ
// tiếng Việt có dấu thì in ra và thoát mã 1. Chữ hiển thị phải nằm trong `lib/<feature>/text.ts`.
// Chạy: npm run check:i18n
import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const SCAN = ["components", "app"]
const SKIP_DIRS = new Set([join("app", "dev")])
const VIETNAMESE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/
const COMMENT_LINE = /^\s*(\/\/|\*|\/\*|\{\/\*)/

function* walk(dir) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(path)) yield* walk(path)
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      yield path
    }
  }
}

/** Bỏ chú thích trong dòng: `/* … *\/`, `{/* … *\/}` và `// …` cuối dòng (không đụng `https://`). */
function stripComments(line) {
  return line.replace(/\{?\/\*.*?\*\/\}?/g, "").replace(/(^|\s)\/\/\s.*$/, "")
}

const hits = []
for (const dir of SCAN) {
  for (const file of walk(dir)) {
    const lines = readFileSync(join(ROOT, file), "utf8").split("\n")
    // Đang ở giữa một chú thích khối nhiều dòng (`/* …` hoặc `{/* …` chưa đóng ở dòng trước).
    let inBlock = false
    lines.forEach((line, index) => {
      if (inBlock) {
        if (line.includes("*/")) {
          inBlock = false
          line = line.slice(line.indexOf("*/") + 2).replace(/^\}/, "")
        } else {
          return
        }
      }
      if (COMMENT_LINE.test(line)) {
        if (/\/\*/.test(line) && !/\*\//.test(line)) inBlock = true
        return
      }
      const code = stripComments(line)
      if (/\/\*/.test(code) && !/\*\//.test(code)) inBlock = true
      const visible = code.replace(/\{?\/\*.*$/, "")
      if (VIETNAMESE.test(visible)) {
        hits.push(
          `${relative(ROOT, join(ROOT, file))}:${index + 1}: ${line.trim()}`
        )
      }
    })
  }
}

if (hits.length > 0) {
  console.log(hits.join("\n"))
  console.log(
    `\ncheck:i18n: ${hits.length} dòng có chữ tiếng Việt viết thẳng trong component.`
  )
  process.exit(1)
}
console.log("check:i18n: không còn chữ tiếng Việt viết thẳng trong component.")
