"use client"

import { FlagGB, FlagVN } from "@/components/ds/flags"
import { cn } from "@/lib/utils"
import { Button, CANVAS_CONTROL_CLASS } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { I18N_TEXT, setLocale, useText } from "@/lib/i18n"

/*
 * Nút đổi ngôn ngữ (DS 7.20, DS2-31; design_system/screens/i18n.md). Một nút bật/tắt giữa tiếng
 * Việt và tiếng Anh, hiện cờ và mã của ngôn ngữ **đang dùng** ("VIE" cờ Việt Nam, "ENG" cờ Anh;
 * Dương chốt 01/12, thay kiểu "English"/"Tiếng Việt" + icon `Languages`). Bấm là đổi sang ngôn ngữ
 * kia ngay, không tải lại trang, không toast. Tooltip và tên truy cập nói việc nút sẽ làm
 * ("Chuyển sang tiếng Anh"); tên truy cập bắt đầu bằng mã hiện trên nút (WCAG "label in name").
 * Ghi vào tài khoản (BR-04 b) do `AuthProvider` lo khi thấy ngôn ngữ đổi.
 */

function CurrentFlag({ flag }: { flag: "vn" | "gb" }) {
  return flag === "vn" ? <FlagVN /> : <FlagGB />
}

/** T1 (hàng tiêu đề trang, ≥ 768; v3) và T3 (màn đăng nhập, đăng ký): Secondary Gray M, nền trắng trên nền trang. */
export function LanguageToggle({ className }: { className?: string }) {
  const { LANGUAGE } = useText(I18N_TEXT)
  const button = (
    <Button
      variant="secondary-gray"
      className={cn(CANVAS_CONTROL_CLASS, className)}
      aria-label={`${LANGUAGE.code}, ${LANGUAGE.hint}`}
      onClick={() => setLocale(LANGUAGE.target)}
    />
  )
  return (
    <Tooltip>
      <TooltipTrigger render={button}>
        <CurrentFlag flag={LANGUAGE.flag} />
        <span>{LANGUAGE.code}</span>
      </TooltipTrigger>
      <TooltipContent side="bottom">{LANGUAGE.hint}</TooltipContent>
    </Tooltip>
  )
}

/**
 * T2 (menu tài khoản trên thanh mobile, < 768): mục menu DS 7.4, cờ và mã ngôn ngữ đang dùng, câu
 * gợi ý việc sẽ làm ở bên phải (menu không có tooltip). Bấm thì đổi ngôn ngữ và đóng menu.
 */
export function LanguageMenuItem() {
  const { LANGUAGE } = useText(I18N_TEXT)
  return (
    <DropdownMenuItem
      aria-label={`${LANGUAGE.code}, ${LANGUAGE.hint}`}
      onClick={() => setLocale(LANGUAGE.target)}
    >
      <CurrentFlag flag={LANGUAGE.flag} />
      <span>{LANGUAGE.code}</span>
      <span className="ml-auto type-body text-fg-subtlest">
        {LANGUAGE.hint}
      </span>
    </DropdownMenuItem>
  )
}
