"use client"

import * as React from "react"

import {
  AUTH_ENDPOINTS,
  api,
  CLIENT_ERRORS,
  isApiError,
  onSessionExpired,
  refreshAccessToken,
  tokenStore,
} from "@/lib/api"
import { accountsApi } from "@/lib/api/accounts"
import {
  hasLocaleChoice,
  setLocale,
  useLocale,
  type Locale,
} from "@/lib/i18n"
import type { UserProfile } from "@/lib/types/account"

import { decodeAccessToken, type SessionUser } from "./session"

type AuthStatus = "loading" | "authenticated" | "anonymous"
type ProfileStatus = "idle" | "loading" | "ready" | "error"

interface AuthContextValue {
  status: AuthStatus
  user: SessionUser | null
  /** Hồ sơ (U1), tải sau khi có phiên. Dùng cho avatar, menu, trang hồ sơ. */
  profile: UserProfile | null
  profileStatus: ProfileStatus
  /** Câu lỗi của lần tải hồ sơ gần nhất (khi `profileStatus = "error"`), vd lỗi mạng. */
  profileError: string | null
  reloadProfile: () => Promise<void>
  /** Cập nhật hồ sơ sau khi sửa (U2) mà không cần tải lại. */
  setProfile: (profile: UserProfile) => void
  /** true khi người dùng vừa chủ động đăng xuất: về /login, không nhớ trang cũ (BR-12). */
  signedOut: boolean
  /** Gọi sau khi đăng nhập hoặc đăng ký thành công. */
  signIn: (accessToken: string) => SessionUser | null
  /** Thu hồi refresh token ở backend (nếu được) và xoá phiên phía client. */
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)
/** Cờ (không phải token) ghi khi đăng xuất lúc mất mạng để lần mở sau huỷ phiên trước khi refresh (BR-12). */
const PENDING_LOGOUT = "auth:pendingLogout"

function readPendingLogout(): boolean {
  try {
    return window.localStorage.getItem(PENDING_LOGOUT) === "1"
  } catch {
    return false
  }
}

function writePendingLogout(pending: boolean) {
  try {
    if (pending) window.localStorage.setItem(PENDING_LOGOUT, "1")
    else window.localStorage.removeItem(PENDING_LOGOUT)
  } catch {
    // Trình duyệt chặn storage: bỏ qua.
  }
}

/**
 * Giữ phiên đăng nhập phía client (TD-12). Khi mở app, thử refresh để khôi phục phiên
 * từ cookie httpOnly. Phiên hết hạn (refresh lỗi) thì chuyển sang chưa đăng nhập.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<AuthStatus>("loading")
  const [user, setUser] = React.useState<SessionUser | null>(null)
  const [profile, setProfileState] = React.useState<UserProfile | null>(null)
  const [profileStatus, setProfileStatus] =
    React.useState<ProfileStatus>("idle")
  const [profileError, setProfileError] = React.useState<string | null>(null)
  const [signedOut, setSignedOut] = React.useState(false)
  const profileRequest = React.useRef(0)

  const reloadProfile = React.useCallback(async () => {
    const requestId = ++profileRequest.current
    setProfileStatus("loading")
    try {
      const next = await accountsApi.me()
      if (profileRequest.current !== requestId) return
      setProfileState(next)
      setProfileStatus("ready")
    } catch (error) {
      if (profileRequest.current !== requestId) return
      setProfileError(
        isApiError(error) ? error.message : CLIENT_ERRORS.INTERNAL_ERROR
      )
      setProfileStatus("error")
    }
  }, [])

  const applyToken = React.useCallback(
    (token: string | null) => {
      const next = token ? decodeAccessToken(token) : null
      tokenStore.set(next ? token : null)
      setUser(next)
      setStatus(next ? "authenticated" : "anonymous")
      if (next) {
        void reloadProfile()
      } else {
        profileRequest.current++
        setProfileState(null)
        setProfileStatus("idle")
      }
      return next
    },
    [reloadProfile]
  )

  React.useEffect(() => {
    let cancelled = false
    const unsubscribe = onSessionExpired(() => applyToken(null))
    if (readPendingLogout()) {
      api
        .post(AUTH_ENDPOINTS.logout, undefined, { auth: false })
        .then(
          () => writePendingLogout(false),
          () => undefined
        )
        .finally(() => {
          if (!cancelled) applyToken(null)
        })
      return () => {
        cancelled = true
        unsubscribe()
      }
    }
    refreshAccessToken().then((token) => {
      if (!cancelled) applyToken(token)
    })
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [applyToken])

  const signIn = React.useCallback(
    (accessToken: string) => {
      writePendingLogout(false)
      setSignedOut(false)
      return applyToken(accessToken)
    },
    [applyToken]
  )

  const signOut = React.useCallback(async () => {
    try {
      await api.post(AUTH_ENDPOINTS.logout, undefined, { auth: false })
      writePendingLogout(false)
    } catch {
      // Đăng xuất lúc mất mạng: nhớ cờ để lần khởi động sau gọi logout trước khi refresh (BR-12).
      writePendingLogout(true)
    }
    setSignedOut(true)
    applyToken(null)
  }, [applyToken])

  const setProfile = React.useCallback((next: UserProfile) => {
    profileRequest.current++
    setProfileState(next)
    setProfileStatus("ready")
  }, [])

  // Ngôn ngữ giao diện và `users.locale` (specs_i18n BR-04; docs/i18n/api_i18n.md mục 4):
  // - trình duyệt chưa có lựa chọn (máy mới): theo tài khoản, rồi lưu trên trình duyệt (c);
  // - trình duyệt đã có lựa chọn mà khác tài khoản (vừa bấm nút, hoặc đổi trước khi đăng nhập):
  //   ghi vào tài khoản bằng U2 (b, c). Không chờ, lỗi thì bỏ qua; lần có phiên sau (hồ sơ
  //   tải lại) sẽ thử ghi lại (design_system/screens/i18n.md).
  // Hồ sơ chưa có `locale` (backend chưa trả) thì không làm gì.
  const locale = useLocale()
  const savingLocale = React.useRef<Locale | null>(null)
  React.useEffect(() => {
    const saved = profile?.locale
    if (status !== "authenticated" || !saved) return
    if (!hasLocaleChoice()) {
      setLocale(saved)
      return
    }
    if (locale === saved || savingLocale.current === locale) return
    savingLocale.current = locale
    accountsApi.updateLocale(locale).then(
      (next) => {
        if (savingLocale.current === locale) savingLocale.current = null
        setProfile(next)
      },
      () => {
        if (savingLocale.current === locale) savingLocale.current = null
      }
    )
  }, [status, profile, locale, setProfile])

  const value = React.useMemo(
    () => ({
      status,
      user,
      profile,
      profileStatus,
      profileError,
      reloadProfile,
      setProfile,
      signedOut,
      signIn,
      signOut,
    }),
    [
      status,
      user,
      profile,
      profileStatus,
      profileError,
      reloadProfile,
      setProfile,
      signedOut,
      signIn,
      signOut,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext)
  if (!context) throw new Error("useAuth phải nằm trong <AuthProvider>")
  return context
}
