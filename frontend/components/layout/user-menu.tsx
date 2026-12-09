"use client"

import Link from "next/link"
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react"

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
 * - `sidebar`: hàng cuối của sidebar (≥ 768; v3, DS3-05 thay vị trí góc trên phải của bản 2.1):
 *   avatar 36 + tên `type-body font-semibold` + email `type-footnote` + `ChevronsUpDown` 16; menu
 *   mở lên trên. Sidebar thu gọn thì chỉ còn avatar, menu mở sang phải.
 * - `bar`: avatar 36 trên thanh trên của mobile. Menu có thêm mục đổi ngôn ngữ, sau "Hồ sơ",
 *   trước "Đăng xuất" (DS 7.20, design_system/screens/i18n.md T2); từ 768 nút đổi ngôn ngữ nằm
 *   ở hàng tiêu đề trang.
 * Panel theo DS 7.4 (dropdown menu).
 * Tên trợ năng lấy từ nội dung nút: "Tài khoản" (ẩn) + tên đang hiện, để khớp chữ nhìn thấy
 * (WCAG 2.5.3). Khi chỉ có avatar, nút đóng vai icon button nên có tooltip "Tài khoản" (DS 7.5).
 */
export function UserMenu({
  placement,
  collapsed = false,
}: {
  placement: "sidebar" | "bar"
  /** Chỉ cho `sidebar`: sidebar đang thu gọn. */
  collapsed?: boolean
}) {
  const ui = useText(UI_TEXT)
  const { profile, signOut } = useAuth()
  const sidebar = placement === "sidebar"
  const expanded = sidebar && !collapsed

  return (
    <DropdownMenu>
      <Tooltip disabled={expanded}>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              className={cn(
                "flex min-w-0 shrink-0 cursor-pointer items-center gap-2.5 rounded-full text-left outline-none",
                "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand data-popup-open:bg-item-hover",
                expanded ? "h-13 w-full p-2 pr-3" : "size-11 justify-center"
              )}
            />
          }
        >
          <Avatar src={profile?.avatarUrl} name={profile?.fullName} size={36} />
          <span className="sr-only">{ui.ACCOUNT}</span>
          {expanded && (
            <>
              <span className="grid min-w-0 flex-1">
                <span className="truncate type-body font-semibold text-fg">
                  {profile?.fullName}
                </span>
                {profile?.email && (
                  <span className="truncate type-footnote text-fg-subtlest">
                    {profile.email}
                  </span>
                )}
              </span>
              <ChevronsUpDown
                aria-hidden
                className="size-4 shrink-0 text-icon-subtle"
              />
            </>
          )}
        </TooltipTrigger>
        <TooltipContent side={sidebar ? "right" : "bottom"}>
          {ui.ACCOUNT}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        side={expanded ? "top" : sidebar ? "right" : "bottom"}
        align={sidebar ? "start" : "end"}
        className={expanded ? "w-(--anchor-width) min-w-56" : "w-72"}
      >
        {profile && !expanded && (
          <div className="px-2.5 pt-1.5 pb-2">
            <p className="m-0 truncate type-body font-semibold text-fg">
              {profile.fullName}
            </p>
            <p className="m-0 truncate type-footnote text-fg-subtlest">
              {profile.email}
            </p>
          </div>
        )}
        {profile && !expanded && <DropdownMenuSeparator />}
        <DropdownMenuLinkItem
          closeOnClick
          render={<Link href={ROUTES.profile} />}
        >
          <UserRound aria-hidden />
          {ui.PROFILE}
        </DropdownMenuLinkItem>
        {!sidebar && <LanguageMenuItem />}
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut aria-hidden />
          {ui.SIGN_OUT}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
