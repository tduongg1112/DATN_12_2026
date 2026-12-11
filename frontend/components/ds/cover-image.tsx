"use client"

import * as React from "react"
import { Leaf } from "lucide-react"

import { cn } from "@/lib/utils"

import { illustrationSrc, USE_ILLUSTRATIONS } from "./states/illustrations"

interface CoverImageProps {
  src: string | null
  alt: string
  /** Kích thước icon của ảnh thay thế; từ 48 trở lên thì dùng minh hoạ `image-missing`. */
  iconSize?: number
  className?: string
  /** Phần tử đè lên ảnh (tag, nút có nền riêng; DS 5.3 không đặt chữ trần lên ảnh). */
  children?: React.ReactNode
}

/**
 * Ảnh do người dùng tải lên (DS 5.3): `object-fit: cover`, nền chờ `bg-skeleton`, bo 12
 * (nơi dùng đổi bằng `className` cho ảnh nhỏ: bo 8). Không có ảnh, hoặc ảnh lỗi (presigned
 * URL hết hạn, TD-01), thì hiện minh hoạ `image-missing` (hoặc icon `Leaf` khi ô nhỏ) trên
 * nền `surface-sunken`. Dùng thẻ `img` vì ảnh đến từ URL do API trả (fe-coding-rules mục 3).
 */
export function CoverImage({
  src,
  alt,
  iconSize = 32,
  className,
  children,
}: CoverImageProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const showImage = src !== null && src !== failedSrc

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl",
        showImage ? "bg-skeleton" : "bg-surface-sunken",
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="grid size-full place-items-center text-icon-subtle"
        >
          {USE_ILLUSTRATIONS && iconSize >= 48 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={illustrationSrc("image-missing")}
              alt=""
              className="h-auto w-20 max-w-[60%] select-none"
            />
          ) : (
            <Leaf size={iconSize} />
          )}
        </div>
      )}
      {children}
    </div>
  )
}
