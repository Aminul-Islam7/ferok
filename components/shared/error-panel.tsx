"use client"

import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

type ErrorPanelProps = {
  title?: string
  message: string
  onRetry?: () => void
  actionLabel?: string
}

export function ErrorPanel({
  title = "Unable to load this section",
  message,
  onRetry,
  actionLabel = "Try again",
}: ErrorPanelProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-2xl bg-status-rejected-bg p-6 text-status-rejected-fg"
    >
      <div className="flex items-center gap-2 font-medium">
        <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p className="text-sm opacity-90">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
