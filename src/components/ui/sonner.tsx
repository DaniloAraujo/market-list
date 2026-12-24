import { Toaster as Sonner } from "sonner"

import { useTheme } from "@/hooks/useTheme"

export function Toaster() {
  const { resolvedTheme } = useTheme()
  const narrow = window.matchMedia?.("(max-width: 1279px)").matches
  const offset = narrow ? { bottom: 132, left: 16, right: 16 } : 24
  return (
    <Sonner
      theme={resolvedTheme}
      position="bottom-center"
      offset={offset}
      mobileOffset={offset}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border !border-border !bg-card !text-card-foreground !font-sans !shadow-md",
          actionButton: "!rounded-lg !bg-primary !text-primary-foreground !font-semibold",
        },
      }}
    />
  )
}
