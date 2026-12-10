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
import { device, validateImageFile } from "@/lib/device"
import type { UserProfile } from "@/lib/types/account"
import { useText } from "@/lib/i18n"

const IMAGE_ERROR_CODES = new Set(["INVALID_IMAGE_TYPE", "IMAGE_TOO_LARGE"])

/**
 * S4 Hồ sơ (design_system/screens/auth.md; US-05; BR-16, BR-17). Khuôn Biểu mẫu (DS2-14):
 * một cột tối đa 720, hai card xếp dọc cách nhau 24.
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
    <div className="grid w-full max-w-(--size-form) gap-6">
      <ProfileInfoCard key={`info-${profile.id}`} profile={profile} />
      {/* BR-17, OQ-27: tài khoản chỉ dùng Google thì không có mục đổi mật khẩu. */}
      {profile.hasPassword && <ChangePasswordCard key={`pw-${profile.id}`} />}
    </div>
  )
}

function ProfileInfoCard({ profile }: { profile: UserProfile }) {
  const T = useText(AUTH_TEXT)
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
    const invalid = validateImageFile(file)
    if (invalid) {
      setErrors((e) => ({ ...e, avatar: invalid }))
      return
    }
    // Nén ở trình duyệt trước khi tải lên (design/06, TD-17).
    const compressed = await device.images.compress(file).catch(() => file)
    setErrors((e) => ({ ...e, avatar: undefined }))
    setAvatar(compressed)
    setPreview(URL.createObjectURL(compressed))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = compact({ fullName: checkFullName(fullName) })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return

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
    <Card>
      <CardHeader>
        <CardTitle level="section">{T.PERSONAL_INFO}</CardTitle>
      </CardHeader>
      <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
        <div className="grid gap-1">
          <div className="flex items-center gap-4">
            <Avatar
              src={preview ?? profile.avatarUrl}
              name={profile.fullName}
              size={48}
            />
            <Button
              type="button"
              variant="tertiary-gray"
              onClick={() => fileInput.current?.click()}
            >
              {T.CHANGE_AVATAR}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png"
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
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />
        {/* Email chỉ để xem: ô chỉ đọc (DS 7.2). */}
        <TextField
          id="email"
          label={T.EMAIL}
          type="email"
          value={profile.email}
          readOnly
        />
        <FormError message={formError} />
        <CardFooter className="mt-1">
          <Button
            type="submit"
            className="w-full md:w-auto"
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

function ChangePasswordCard() {
  const T = useText(AUTH_TEXT)
  const [values, setValues] = React.useState(EMPTY_PASSWORDS)
  const [errors, setErrors] = React.useState<FieldErrors<PasswordFieldName>>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const bind = (field: PasswordFieldName) => ({
    value: values[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [field]: e.target.value })),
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
    if (Object.keys(found).length > 0) return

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
    <Card>
      <CardHeader>
        <CardTitle level="section">{T.CHANGE_PASSWORD}</CardTitle>
      </CardHeader>
      <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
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
        {/* Một màn chỉ một Primary (DS mục 1): nút của card thứ hai là Tertiary Gray (nút viền, Figma U10). */}
        <CardFooter className="mt-1">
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
