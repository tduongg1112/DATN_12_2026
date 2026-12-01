"use client"

import * as React from "react"

import { OfflineBanner } from "@/components/ds/states"
import { ToastProvider } from "@/components/ds/toast"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/lib/auth"
import { HtmlLang } from "@/lib/i18n"

/** Provider dùng chung cho toàn app (client). Tooltip dùng chung độ trễ 300 ms (DS 7.5). */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <TooltipProvider>
          <AuthProvider>
            <HtmlLang />
            <OfflineBanner />
            {children}
          </AuthProvider>
        </TooltipProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
