"use client"

import * as React from "react"

/**
 * Trạng thái thu/mở của sidebar (DS2-02). Chưa chọn: ≥ 1280 mở, 768–1279 thu. Người dùng
 * bấm nút thu/mở thì lưu lựa chọn ở trình duyệt. Đây chỉ là tiện ích hiển thị: đọc hoặc ghi
 * lỗi (chế độ riêng tư, chặn lưu trữ) thì về mặc định, không ảnh hưởng chức năng.
 */
type Preference = "expanded" | "collapsed" | null

const STORAGE_KEY = "ui.sidebar"
const WIDE_QUERY = "(min-width: 1280px)"

const listeners = new Set<() => void>()
let cached: Preference | undefined

function readPreference(): Preference {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === "expanded" || value === "collapsed" ? value : null
  } catch {
    return null
  }
}

function getPreference(): Preference {
  if (cached === undefined) cached = readPreference()
  return cached
}

function setPreference(next: Preference): void {
  cached = next
  try {
    if (next) window.localStorage.setItem(STORAGE_KEY, next)
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Không lưu được thì chỉ giữ trong phiên hiện tại.
  }
  listeners.forEach((listener) => listener())
}

function subscribePreference(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function subscribeWide(listener: () => void): () => void {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}

/** `[collapsed, toggle]`. Phía máy chủ coi như thu gọn (chỉ icon). */
export function useSidebarCollapsed(): [boolean, () => void] {
  const preference = React.useSyncExternalStore(
    subscribePreference,
    getPreference,
    () => null
  )
  const wide = React.useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false
  )
  const collapsed = preference ? preference === "collapsed" : !wide
  const toggle = React.useCallback(
    () => setPreference(collapsed ? "expanded" : "collapsed"),
    [collapsed]
  )
  return [collapsed, toggle]
}
