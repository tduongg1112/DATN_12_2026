"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"

import { FormError, PasswordField, TextField } from "@/components/ds/field"
import { IconButton } from "@/components/ds/icon-button"
import { PageSkeleton } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { accountsApi } from "@/lib/api/accounts"
import { useAuth } from "@/lib/auth"
import { AUTH_TEXT } from "@/lib/auth/messages"
import {
  checkConfirm,
  checkEmail,
  checkFullName,
  checkNewPassword,
  compact,
  type FieldErrors,
} from "@/lib/auth/validation"
import { ROUTES } from "@/lib/navigation"

import { AuthCardHeader, AuthSwitchLine } from "./auth-card"
import { useAuthRedirect, withNext } from "./use-auth-redirect"
import { UI_TEXT, useDocumentTitle, useText } from "@/lib/i18n"

type RegisterField = "fullName" | "email" | "password" | "confirmPassword"

/**
 * S2 Tạo tài khoản (design_system/screens/auth.md; US-01; BR-05, 06, 10, 11). Khuôn Xác thực
 * (DS 6.6): nút quay lại, logo, tiêu đề, form, dòng sang đăng nhập.
 */
export function RegisterView() {
  const T = useText(AUTH_TEXT)
  const ui = useText(UI_TEXT)
  useDocumentTitle(T.CREATE_ACCOUNT)
  const { ready, next } = useAuthRedirect()
  if (!ready) return <PageSkeleton label={ui.CHECKING_SESSION} />

  return (
    <>
      <AuthCardHeader
        title={T.CREATE_ACCOUNT}
        top={
          // Luôn có nút quay lại: app đóng gói không có nút Back của trình duyệt (DS 6.5).
          <IconButton
            label={ui.BACK}
            variant="tertiary-gray"
            href={withNext(ROUTES.login, next)}
          >
            <ArrowLeft aria-hidden />
          </IconButton>
        }
      />
      <div className="grid gap-6">
        <RegisterForm />
        <AuthSwitchLine
          prompt={T.HAVE_ACCOUNT}
          linkLabel={T.LOGIN}
          href={withNext(ROUTES.login, next)}
        />
      </div>
    </>
  )
}

function RegisterForm() {
  const T = useText(AUTH_TEXT)
  const { signIn } = useAuth()
  const [values, setValues] = React.useState<Record<RegisterField, string>>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = React.useState<FieldErrors<RegisterField>>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const bind = (field: RegisterField) => ({
    value: values[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [field]: e.target.value })),
    error: errors[field],
  })

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // BR-11: báo lỗi dưới từng trường, giữ nguyên dữ liệu đã nhập.
    const found = compact<RegisterField>({
      fullName: checkFullName(values.fullName),
      email: checkEmail(values.email),
      password: checkNewPassword(values.password),
      confirmPassword: checkConfirm(values.password, values.confirmPassword),
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const { accessToken } = await accountsApi.register({
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
      })
      notify(T.REGISTER_SUCCESS, { tone: "success" })
      // Tự đăng nhập (BR-06); useAuthRedirect chuyển trang.
      signIn(accessToken)
    } catch (error) {
      if (isApiError(error) && error.errors.length > 0) {
        // Gồm cả "Email này đã có tài khoản…" dưới ô Email (BR-10).
        setErrors(fieldErrors(error))
      } else {
        setFormError(
          isApiError(error) ? error.message : CLIENT_ERRORS.INTERNAL_ERROR
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <TextField
        id="fullName"
        label={T.FULL_NAME}
        type="text"
        size="lg"
        autoComplete="name"
        {...bind("fullName")}
      />
      <TextField
        id="email"
        label={T.EMAIL}
        type="email"
        size="lg"
        inputMode="email"
        autoComplete="email"
        {...bind("email")}
      />
      <PasswordField
        id="password"
        label={T.PASSWORD}
        size="lg"
        autoComplete="new-password"
        help={T.PASSWORD_HINT}
        {...bind("password")}
      />
      <PasswordField
        id="confirmPassword"
        label={T.CONFIRM_PASSWORD}
        size="lg"
        autoComplete="new-password"
        {...bind("confirmPassword")}
      />
      <FormError message={formError} />
      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        {T.REGISTER_SUBMIT}
      </Button>
    </form>
  )
}
