"use client"

import { Ellipsis, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useText } from "@/lib/i18n"
import { PLANTS_TEXT } from "@/lib/plants/text"

/**
 * Nút "⋯" cuối một lịch nhắc hoặc một ghi chú chăm sóc (US-13, US-14; Dương yêu cầu 10/12): icon
 * button Text cỡ S có tooltip (DS 7.1, 7.5), mở dropdown (DS 7.4) gồm "Sửa" và "Xoá" (kiểu nguy
 * hiểm). Dưới 768 vùng chạm vẫn đủ 44 nhờ `::after` của `Button`.
 */
export function ItemActions({
  label,
  onEdit,
  onDelete,
}: {
  /** Tên mục, ghép vào nhãn "Tuỳ chọn cho …" của nút. */
  label: string
  onEdit: () => void
  onDelete: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const name = T.ITEM_ACTIONS(label)
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button
                  variant="text"
                  size="icon-sm"
                  aria-label={name}
                  className="shrink-0"
                />
              }
            />
          }
        >
          <Ellipsis aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="top">{name}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuItem onClick={onEdit}>
          <Pencil aria-hidden />
          {T.EDIT_ITEM}
        </DropdownMenuItem>
        <DropdownMenuItem variant="danger" onClick={onDelete}>
          <Trash2 aria-hidden />
          {T.DELETE_ITEM}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
