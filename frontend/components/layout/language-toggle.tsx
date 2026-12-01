"use client"

import { Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { I18N_TEXT, setLocale, useText } from "@/lib/i18n"

/*
 * Nút đổi ngôn ngữ (DS 7.20, DS2-30; design_system/screens/i18n.md). Một nút bật/tắt giữa tiếng
 * Việt và tiếng Anh. Nhãn là tên ngôn ngữ sẽ chuyển sang, viết bằng chính ngôn ngữ đó, có `lang`
 * riêng để trình đọc màn hình đọc đúng; nhãn hiện sẵn nên không cần `aria-label` hay tooltip.
 * Bấm là đổi ngay, không tải lại trang, không toast. Ghi vào tài khoản (BR-04 b) do
 * `AuthProvider` lo khi thấy ngôn ngữ đổi.
 */

/** T1 (thanh trên vùng nội dung, ≥ 768) và T3 (màn đăng nhập, đăng ký): Tertiary Gray M. */
export function LanguageToggle({ className }: { className?: string }) {
  const { SWITCH } = useText(I18N_TEXT)
  return (
    <Button
      variant="tertiary-gray"
      className={className}
      onClick={() => setLocale(SWITCH.target)}
    >
      <Languages aria-hidden className="size-4" />
      <span lang={SWITCH.target}>{SWITCH.label}</span>
    </Button>
  )
}

/** T2 (menu tài khoản trên thanh mobile, < 768): mục menu DS 7.4; bấm thì đóng menu. */
export function LanguageMenuItem() {
  const { SWITCH } = useText(I18N_TEXT)
  return (
    <DropdownMenuItem onClick={() => setLocale(SWITCH.target)}>
      <Languages aria-hidden />
      <span lang={SWITCH.target}>{SWITCH.label}</span>
    </DropdownMenuItem>
  )
}
