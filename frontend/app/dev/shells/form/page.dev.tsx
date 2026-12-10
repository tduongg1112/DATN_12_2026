import { AuthScreen } from "@/components/auth/auth-card"
import { FormError, PasswordField, TextField } from "@/components/ds/field"
import { FormShell } from "@/components/layout/page-shells"
import { Button } from "@/components/ui/button"

/** Khuôn Xác thực với ô nhập mẫu (DS 6.6, 7.2; Figma A1, M9), chỉ để xem khi dev. */
export default function FormShellPreview() {
  return (
    <FormShell>
      <AuthScreen title="Đăng nhập" banner>
        <form className="grid gap-5">
          <TextField
            id="email"
            label="Email"
            type="email"
            size="lg"
            autoComplete="email"
            inputMode="email"
          />
          <PasswordField
            id="password"
            label="Mật khẩu"
            size="lg"
            autoComplete="current-password"
            error="Email hoặc mật khẩu không đúng"
          />
          <FormError message="Email hoặc mật khẩu không đúng" />
          <Button type="button" size="lg" className="w-full">
            Đăng nhập
          </Button>
        </form>
      </AuthScreen>
    </FormShell>
  )
}
