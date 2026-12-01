"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Cờ cho nút đổi ngôn ngữ (DS 7.20, DS2-31): cờ Việt Nam cho tiếng Việt, cờ Anh cho tiếng Anh
 * (Dương chốt 01/12). Vẽ bằng SVG trong code, không thêm thư viện, không dùng emoji cờ (Windows
 * không hiện cờ emoji mà ra hai chữ cái). Khung 20 × 14, bo `rounded-xs`, viền mảnh
 * `line-subtlest` để cờ nền sáng không lẫn vào nền trắng. Màu cờ là màu quốc kỳ, ngoại lệ của luật
 * "chỉ dùng token Semantic" giống màu logo Google (DS 7.20). Chỉ để trang trí: `aria-hidden`,
 * tên ngôn ngữ nằm ở chữ đi kèm.
 */

/**
 * Kích thước `svg` đặt bằng inline style: mục menu (`[&_svg]:size-4`) và nút ép cỡ mọi `svg` con
 * bằng class, mạnh hơn class của cờ; style nội tuyến giữ cờ lấp đúng khung.
 */
const FILL: React.CSSProperties = { width: "100%", height: "100%" }

const FRAME =
  "inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-xs outline outline-line-subtlest -outline-offset-1"

/** Quốc kỳ Việt Nam: nền đỏ, sao vàng năm cánh ở giữa (tỉ lệ 3:2). */
export function FlagVN({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn(FRAME, className)}>
      <svg viewBox="0 0 30 20" style={FILL}>
        <rect width="30" height="20" fill="#DA251D" />
        <polygon
          fill="#FFFF00"
          points="15,4 16.347,8.146 20.706,8.146 17.18,10.708 18.527,14.854 15,12.292 11.473,14.854 12.82,10.708 9.294,8.146 13.653,8.146"
        />
      </svg>
    </span>
  )
}

/** Quốc kỳ Anh (Union Jack), cắt giữa cho vừa khung 3:2 cùng cỡ cờ Việt Nam. */
export function FlagGB({ className }: { className?: string }) {
  // id của clipPath phải duy nhất khi trang có nhiều cờ (thanh trên và menu).
  const id = React.useId().replace(/:/g, "")
  return (
    <span aria-hidden className={cn(FRAME, className)}>
      <svg
        viewBox="0 0 60 30"
        preserveAspectRatio="xMidYMid slice"
        style={FILL}
      >
        <clipPath id={`${id}-s`}>
          <path d="M0,0 v30 h60 v-30 z" />
        </clipPath>
        <clipPath id={`${id}-t`}>
          <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
        </clipPath>
        <g clipPath={`url(#${id}-s)`}>
          <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
          <path
            d="M0,0 L60,30 M60,0 L0,30"
            clipPath={`url(#${id}-t)`}
            stroke="#C8102E"
            strokeWidth="4"
          />
          <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        </g>
      </svg>
    </span>
  )
}
