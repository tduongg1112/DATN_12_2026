"use client"

import * as React from "react"

import { OfflineBanner } from "@/components/ds/states"
import { ToastProvider } from "@/components/ds/toast"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/lib/auth"

/** Provider dùng chung cho toàn app (client). Tooltip dùng chung độ trễ 300 ms (DS 7.5). */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <TooltipProvider>
          <AuthProvider>
            <OfflineBanner />
            {children}
          </AuthProvider>
        </TooltipProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
