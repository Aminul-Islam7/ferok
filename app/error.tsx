"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[ferok] route error:", error)
  }, [error])

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-status-rejected-bg text-status-rejected-fg">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        We ran into an unexpected problem loading this view. Try again or return to the
        homepage.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button className="rounded-full px-5" onClick={reset}>
          Try again
        </Button>
        <Button
          variant="outline"
          className="rounded-full px-5"
          render={<Link href="/" />}
          nativeButton={false}
        >
          Home
        </Button>
      </div>
    </main>
  )
}
