"use client"

import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const emptySubscribe = () => () => {}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )

  const isDark = mounted ? resolvedTheme === "dark" : false

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="rounded-full"
          />
        }
      >
        <Sun className="hidden size-[18px] dark:block" aria-hidden="true" />
        <Moon className="block size-[18px] dark:hidden" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent className="flex items-center gap-2">
        <span>{mounted ? (isDark ? "Light mode" : "Dark mode") : "Toggle theme"}</span>
        <kbd className="rounded bg-background/15 px-1.5 py-0.5 font-sans text-[10px] font-medium opacity-90">
          D
        </kbd>
      </TooltipContent>
    </Tooltip>
  )
}
