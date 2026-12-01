"use client"

import Link from "next/link"
import { ChevronDown, LogOut, UserRound } from "lucide-react"

import { Avatar } from "@/components/ds/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth"
import { ROUTES } from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { LanguageMenuItem } from "./language-toggle"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * S3 Menu ảnh đại diện (design_system/screens/auth.md; BR-12, US-05): "Hồ sơ", "Đăng xuất".
 * Đăng xuất: thu hồi phiên rồi về màn đăng nhập (RequireAuth chuyển trang).
 * - `topbar`: góc trên phải vùng nội dung (≥ 768, Dương chốt 26/11): avatar 32 + tên
 *   `type-body font-medium` (từ 1024) + `ChevronDown` 16 (DS 6.2).
 * - `bar`: avatar 32 trên thanh trên nền tối của mobile. Menu có thêm mục đổi ngôn ngữ, sau
 *   "Hồ sơ", trước "Đăng xuất" (DS 7.20, design_system/screens/i18n.md T2); từ 768 nút này nằm
 *   trên thanh trên.
 * Panel theo DS 7.4 (dropdown menu).
 * Tên trợ năng lấy từ nội dung nút: "Tài khoản" (ẩn) + tên đang hiện, để khớp chữ nhìn thấy
 * (WCAG 2.5.3). Khi chỉ có avatar, nút đóng vai icon button nên có tooltip "Tài khoản" (DS 7.5).
 */
export function UserMenu({ placement }: { placement: "topbar" | "bar" }) {
  const ui = useText(UI_TEXT)
  const { profile, signOut } = useAuth()
  const topbar = placement === "topbar"

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              className={cn(
                "flex min-w-0 shrink-0 cursor-pointer items-center gap-2 rounded-md outline-none",
                "transition-colors duration-[var(--dur-fast)] ease-standard",
                topbar
                  ? "h-10 px-1 hover:bg-item-hover focus-visible:ring-focus-brand data-popup-open:bg-item-hover lg:pr-2"
                  : "size-11 justify-center hover:bg-surface-inverse-hover focus-visible:ring-focus-inverse data-popup-open:bg-surface-inverse-hover"
              )}
            />
          }
        >
          <Avatar src={profile?.avatarUrl} name={profile?.fullName} size={32} />
          <span className="sr-only">{ui.ACCOUNT}</span>
          {topbar && (
            <>
              <span className="hidden max-w-40 truncate type-body font-medium text-fg lg:block">
                {profile?.fullName}
              </span>
              <ChevronDown
                aria-hidden
                className="size-4 shrink-0 text-icon-subtle"
              />
            </>
          )}
        </TooltipTrigger>
        <TooltipContent side="bottom">{ui.ACCOUNT}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="bottom" align="end" className="w-72">
        {profile && (
          <div className="px-2 pt-1.5 pb-2">
            <p className="m-0 truncate type-body font-medium text-fg">
              {profile.fullName}
            </p>
            <p className="m-0 truncate type-body text-fg-subtlest">
              {profile.email}
            </p>
          </div>
        )}
        {profile && <DropdownMenuSeparator />}
        <DropdownMenuLinkItem
          closeOnClick
          render={<Link href={ROUTES.profile} />}
        >
          <UserRound aria-hidden />
          {ui.PROFILE}
        </DropdownMenuLinkItem>
        {!topbar && <LanguageMenuItem />}
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut aria-hidden />
          {ui.SIGN_OUT}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
