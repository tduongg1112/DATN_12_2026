"use client"

import * as React from "react"

import { Avatar } from "@/components/ds/avatar"
import { FormError, PasswordField, TextField } from "@/components/ds/field"
import { ErrorState, PageSkeleton } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { accountsApi } from "@/lib/api/accounts"
import { useAuth } from "@/lib/auth"
import { AUTH_TEXT } from "@/lib/auth/messages"
import {
  checkConfirm,
  checkFullName,
  checkNewPassword,
  checkPasswordPresent,
  compact,
  type FieldErrors,
} from "@/lib/auth/validation"
import { checkImageFile, device, IMAGE_RULES } from "@/lib/device"
import type { UserProfile } from "@/lib/types/account"
import { UI_TEXT, useText } from "@/lib/i18n"

const IMAGE_ERROR_CODES = new Set(["INVALID_IMAGE_TYPE", "IMAGE_TOO_LARGE"])

/**
 * S4 Hồ sơ (design_system/screens/auth.md; US-05; BR-16, BR-17), bản v4 (Figma U10, M12): hai thẻ
 * form "Thông tin cá nhân" và "Đổi mật khẩu". Từ 1280 hai thẻ nằm cạnh nhau, cách 24, bằng đáy
 * (hàng nút của mỗi thẻ nằm ở đáy thẻ); dưới 1280 xếp dọc trong một cột tối đa 720 (mobile cách
 * 20).
 */
export function ProfileView() {
  const T = useText(AUTH_TEXT)
  const { profile, profileStatus, profileError, reloadProfile } = useAuth()

  if (profileStatus === "error") {
    return (
      <ErrorState
        // screens/auth.md S4 "Lỗi tải": `message` của lỗi (vd mất mạng).
        message={profileError ?? CLIENT_ERRORS.INTERNAL_ERROR}
        onRetry={() => void reloadProfile()}
      />
    )
  }
  if (!profile) return <PageSkeleton label={T.PROFILE_LOADING} />

  return (
    <div className="grid w-full max-w-(--size-form) grid-cols-1 gap-5 md:gap-6 xl:max-w-none xl:grid-cols-2">
      <ProfileInfoCard key={`info-${profile.id}`} profile={profile} />
      {/* BR-17, OQ-27: tài khoản chỉ dùng Google thì không có mục đổi mật khẩu. */}
      {profile.hasPassword && (
        <ChangePasswordCard key={`pw-${profile.id}`} email={profile.email} />
      )}
    </div>
  )
}

/**
 * Thẻ form v4 (DS4-09, Figma U10): bo 28, padding 28 từ 768 (mobile theo thẻ, 20), các nhóm cách
 * 20; form giãn hết chiều cao thẻ để hàng nút căn phải nằm ở đáy (hai thẻ cạnh nhau bằng đáy).
 */
const FORM_CARD_CLASS = "gap-5 rounded-2xl md:p-7"
const FORM_CLASS = "flex flex-1 flex-col gap-5"
/** Hàng nút cuối form: căn phải từ 768, dưới 768 nút rộng hết (DS4-04). */
const FORM_FOOTER_CLASS = "mt-auto pt-1"

function ProfileInfoCard({ profile }: { profile: UserProfile }) {
  const T = useText(AUTH_TEXT)
  const ui = useText(UI_TEXT)
  const { setProfile } = useAuth()
  const fileInput = React.useRef<HTMLInputElement>(null)
  const [fullName, setFullName] = React.useState(profile.fullName)
  const [avatar, setAvatar] = React.useState<Blob | null>(null)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [errors, setErrors] = React.useState<
    FieldErrors<"fullName" | "avatar">
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const isDirty = fullName.trim() !== profile.fullName || avatar !== null

  React.useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  // Thu hồi URL xem trước cũ để không rò bộ nhớ.
  React.useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function handlePickAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    const check = await checkImageFile(file)
    if (!check.ok) {
      setErrors((e) => ({ ...e, avatar: check.message }))
      return
    }
    // Nén ở trình duyệt trước khi tải lên (design/06, TD-17).
    const compressed = await device.images
      .compress(check.image)
      .catch(() => check.image)
    setErrors((e) => ({ ...e, avatar: undefined }))
    setAvatar(compressed)
    setPreview(URL.createObjectURL(compressed))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = compact({ fullName: checkFullName(fullName) })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) {
      if (found.fullName) document.getElementById("fullName")?.focus()
      return
    }

    setSubmitting(true)
    try {
      const updated = await accountsApi.updateProfile({
        fullName: fullName.trim(),
        avatar,
      })
      setProfile(updated)
      setFullName(updated.fullName)
      setAvatar(null)
      setPreview(null)
      notify(T.PROFILE_UPDATED, { tone: "success" })
    } catch (error) {
      if (isApiError(error) && IMAGE_ERROR_CODES.has(error.code)) {
        setErrors({ avatar: error.message })
      } else if (isApiError(error) && error.errors.length > 0) {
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
    <Card className={FORM_CARD_CLASS}>
      <CardHeader>
        <CardTitle level="section">{T.PERSONAL_INFO}</CardTitle>
      </CardHeader>
      <form className={FORM_CLASS} noValidate onSubmit={handleSubmit}>
        <div className="grid gap-2">
          <div className="flex items-center gap-4">
            <Avatar
              src={preview ?? profile.avatarUrl}
              name={profile.fullName}
              size={56}
            />
            {/* Nút viền nhỏ cạnh ảnh đại diện (Figma U10, M12): cao 40, mobile 44 cho vùng chạm. */}
            <Button
              type="button"
              variant="tertiary-gray"
              className="h-11 px-5 md:h-10"
              onClick={() => fileInput.current?.click()}
            >
              {T.CHANGE_AVATAR}
            </Button>
            {preview && (
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => {
                  setAvatar(null)
                  setPreview(null)
                  setErrors((e) => ({ ...e, avatar: undefined }))
                }}
              >
                {ui.RESET}
              </Button>
            )}
            <input
              ref={fileInput}
              id="profile-avatar"
              name="avatar"
              type="file"
              accept={IMAGE_RULES.accept}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={handlePickAvatar}
            />
          </div>
          {errors.avatar && (
            <p role="alert" className="m-0 type-footnote text-fg-danger">
              {errors.avatar}
            </p>
          )}
        </div>
        <TextField
          id="fullName"
          label={T.FULL_NAME}
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            setErrors((prev) =>
              prev.fullName ? { ...prev, fullName: undefined } : prev
            )
            if (formError) setFormError(null)
          }}
          error={errors.fullName}
        />
        {/* Email chỉ để xem: ô chỉ đọc (DS 7.2). */}
        <TextField
          id="email"
          label={T.EMAIL}
          type="email"
          autoComplete="email"
          value={profile.email}
          readOnly
        />
        <FormError message={formError} />
        <CardFooter className={FORM_FOOTER_CLASS}>
          <Button
            type="submit"
            className="w-full md:w-auto"
            disabled={!isDirty}
            loading={submitting}
          >
            {T.SAVE_CHANGES}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

type PasswordFieldName =
  "currentPassword" | "newPassword" | "confirmNewPassword"

const EMPTY_PASSWORDS: Record<PasswordFieldName, string> = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
}

function ChangePasswordCard({ email }: { email: string }) {
  const T = useText(AUTH_TEXT)
  const [values, setValues] = React.useState(EMPTY_PASSWORDS)
  const [errors, setErrors] = React.useState<FieldErrors<PasswordFieldName>>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const bind = (field: PasswordFieldName) => ({
    value: values[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }))
      setErrors((prev) =>
        prev[field] ? { ...prev, [field]: undefined } : prev
      )
      if (formError) setFormError(null)
    },
    error: errors[field],
  })

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = compact<PasswordFieldName>({
      currentPassword: checkPasswordPresent(values.currentPassword),
      newPassword: checkNewPassword(values.newPassword),
      confirmNewPassword: checkConfirm(
        values.newPassword,
        values.confirmNewPassword
      ),
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) {
      const first = (
        ["currentPassword", "newPassword", "confirmNewPassword"] as const
      ).find((k) => found[k])
      if (first) document.getElementById(first)?.focus()
      return
    }

    setSubmitting(true)
    try {
      await accountsApi.changePassword(values)
      setValues(EMPTY_PASSWORDS)
      notify(T.PASSWORD_CHANGED, { tone: "success" })
    } catch (error) {
      if (isApiError(error) && error.errors.length > 0) {
        // Gồm "Mật khẩu hiện tại không đúng" dưới ô mật khẩu hiện tại (OQ-33).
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
    <Card className={FORM_CARD_CLASS}>
      <CardHeader>
        <CardTitle level="section">{T.CHANGE_PASSWORD}</CardTitle>
      </CardHeader>
      <form className={FORM_CLASS} noValidate onSubmit={handleSubmit}>
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={email}
          readOnly
          tabIndex={-1}
          aria-hidden
          className="sr-only"
        />
        <PasswordField
          id="currentPassword"
          label={T.CURRENT_PASSWORD}
          autoComplete="current-password"
          {...bind("currentPassword")}
        />
        <PasswordField
          id="newPassword"
          label={T.NEW_PASSWORD}
          autoComplete="new-password"
          help={T.PASSWORD_HINT}
          {...bind("newPassword")}
        />
        <PasswordField
          id="confirmNewPassword"
          label={T.CONFIRM_NEW_PASSWORD}
          autoComplete="new-password"
          {...bind("confirmNewPassword")}
        />
        <FormError message={formError} />
        {/* Một màn chỉ một nút chính (DS4-04): nút của thẻ thứ hai là nút viền (Figma U10, M12). */}
        <CardFooter className={FORM_FOOTER_CLASS}>
          <Button
            type="submit"
            variant="tertiary-gray"
            className="w-full md:w-auto"
            loading={submitting}
          >
            {T.CHANGE_PASSWORD}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
