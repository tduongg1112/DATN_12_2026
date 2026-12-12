"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { FormError, PasswordField, TextField } from "@/components/ds/field"
import { PageSkeleton } from "@/components/ds/states"
import { Button } from "@/components/ui/button"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { accountsApi } from "@/lib/api/accounts"
import { useAuth } from "@/lib/auth"
import { useReloadOnBfcacheRestore } from "@/lib/auth/use-reload-on-bfcache"
import { AUTH_TEXT } from "@/lib/auth/messages"
import {
  checkEmail,
  checkPasswordPresent,
  compact,
  type FieldErrors,
} from "@/lib/auth/validation"
import { ROUTES } from "@/lib/navigation"

import { AuthScreen, AuthSwitchLine, LabeledDivider } from "./auth-card"
import { GoogleButton } from "./google-button"
import { useAuthRedirect, withNext } from "./use-auth-redirect"
import { UI_TEXT, useDocumentTitle, useText } from "@/lib/i18n"

type LoginField = "email" | "password"

/**
 * S1 Đăng nhập (design_system/screens/auth.md; US-02, US-03; BR-01, 02, 03, 07, 08, 09).
 * Khuôn Xác thực v4 (`AuthScreen`, Figma A1, M9): tiêu đề, nút Google (nút viền), "hoặc", form
 * (ô nhập cao 48, các trường cách 20), nút chính rộng hết, dòng sang đăng ký; dưới 1024 có dải ảnh
 * trên thẻ form.
 */
export function LoginView() {
  const T = useText(AUTH_TEXT)
  const ui = useText(UI_TEXT)
  useDocumentTitle(T.LOGIN)
  useReloadOnBfcacheRestore()
  const { ready, next } = useAuthRedirect()
  const searchParams = useSearchParams()
  const googleFailed = searchParams.get("error") === "google"

  return (
    <AuthScreen title={T.LOGIN} banner>
      {ready ? (
        <div className="grid gap-5">
          <GoogleButton next={next} />
          <LabeledDivider>{T.OR}</LabeledDivider>
          <LoginForm initialError={googleFailed ? T.GOOGLE_FAILED : null} />
          <AuthSwitchLine
            prompt={T.NO_ACCOUNT}
            linkLabel={T.CREATE_ACCOUNT}
            href={withNext(ROUTES.register, next)}
          />
        </div>
      ) : (
        <PageSkeleton label={ui.CHECKING_SESSION} />
      )}
    </AuthScreen>
  )
}

function LoginForm({ initialError }: { initialError: string | null }) {
  const T = useText(AUTH_TEXT)
  const { signIn } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [errors, setErrors] = React.useState<FieldErrors<LoginField>>({})
  const [formError, setFormError] = React.useState<string | null>(initialError)
  const [submitting, setSubmitting] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = compact<LoginField>({
      email: checkEmail(email),
      password: checkPasswordPresent(password),
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) {
      const first = (["email", "password"] as const).find((k) => found[k])
      if (first) document.getElementById(first)?.focus()
      return
    }

    setSubmitting(true)
    try {
      const { accessToken } = await accountsApi.login({
        email: email.trim(),
        password,
      })
      // useAuthRedirect chuyển trang theo vai trò khi phiên được tạo (BR-03).
      signIn(accessToken)
    } catch (error) {
      if (isApiError(error) && error.errors.length > 0) {
        setErrors(fieldErrors(error))
      } else {
        // BR-07: sai email hoặc mật khẩu không chỉ ra trường nào; BR-08: bị tạm khoá.
        setFormError(
          isApiError(error) ? error.message : CLIENT_ERRORS.INTERNAL_ERROR
        )
        if (isApiError(error) && error.code === "AUTH_INVALID_CREDENTIALS") {
          setPassword("")
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <TextField
        id="email"
        label={T.EMAIL}
        type="email"
        size="lg"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setErrors((prev) => (prev.email ? { ...prev, email: undefined } : prev))
          if (formError) setFormError(null)
        }}
        error={errors.email}
      />
      <PasswordField
        id="password"
        label={T.PASSWORD}
        size="lg"
        autoComplete="current-password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          setErrors((prev) =>
            prev.password ? { ...prev, password: undefined } : prev
          )
          if (formError) setFormError(null)
        }}
        error={errors.password}
      />
      <FormError message={formError} />
      <Button type="submit" className="w-full" loading={submitting}>
        {T.LOGIN}
      </Button>
    </form>
  )
}
