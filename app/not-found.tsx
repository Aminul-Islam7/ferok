import Link from "next/link"
import { Compass } from "lucide-react"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <BrandWordmark className="mb-8" />
      <div className="flex size-16 items-center justify-center rounded-full bg-surface-subtle text-primary">
        <Compass className="size-8" aria-hidden="true" />
      </div>
      <p className="mt-5 font-display text-6xl font-bold tracking-tight text-foreground tabular-nums">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The listing or page you&apos;re looking for may have moved, been sold, or no longer
        exists on Ferok.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button className="rounded-full px-6" render={<Link href="/" />} nativeButton={false}>
          Back to Home
        </Button>
        <Button
          variant="outline"
          className="rounded-full px-6"
          render={<Link href="/listings" />}
          nativeButton={false}
        >
          Browse Listings
        </Button>
      </div>
    </main>
  )
}
