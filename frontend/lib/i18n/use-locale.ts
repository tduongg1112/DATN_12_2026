"use client"

import * as React from "react"

import {
  DEFAULT_LOCALE,
  getLocale,
  subscribeLocale,
  type Locale,
  type Localized,
} from "./locale"

function serverLocale(): Locale {
  return DEFAULT_LOCALE
}

/**
 * Ngôn ngữ đang dùng; component tự vẽ lại khi đổi. Lúc prerender và hydrate dùng ngôn ngữ
 * mặc định (`vi`), xong hydrate React tự vẽ lại theo lựa chọn đã lưu, nên không lệch hydrate.
 */
export function useLocale(): Locale {
  return React.useSyncExternalStore(subscribeLocale, getLocale, serverLocale)
}

/** Bản chữ theo ngôn ngữ đang dùng, vd `const T = useText(PLANTS_TEXT)`. */
export function useText<T>(dict: Localized<T>): T {
  return dict[useLocale()]
}
