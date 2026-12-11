"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "cn"

/**
 * Tabs gạch chân (DS 7.7): chuyển nội dung trong cùng trang. Tab cao 44, chữ
 * `type-body font-medium text-fg-subtle`, cách nhau 24; tab đang chọn chữ `text-fg-strong`, gạch
 * dưới 2px `bg-brand-bold`. Hàng tab có viền dưới `border-line-subtlest`.
 */
function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("grid grid-cols-1 gap-4", className)}
      {...props}
    />
  )
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "-m-1 flex gap-6 overflow-x-auto border-b border-line-subtlest p-1 [scrollbar-width:none]",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 type-body font-medium whitespace-nowrap text-fg-subtle outline-none",
        "transition-colors duration-[var(--dur-base)] ease-standard hover:text-fg focus-visible:ring-focus-neutral",
        "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand-bold after:opacity-0 after:transition-opacity after:duration-[var(--dur-base)] after:ease-standard",
        "data-active:text-fg-strong data-active:after:opacity-100",
        "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled [&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("min-w-0 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
