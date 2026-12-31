import Link from "next/link"
import { ShieldAlert } from "lucide-react"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Button } from "@/components/ui/button"
import { getDashboardPathForRole, getServerSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function UnauthorizedPage() {
  const session = await getServerSession()
  const user = toHeaderUser(session)
  const returnPath = user ? getDashboardPathForRole(user.role) : "/login"

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <BrandWordmark className="mb-8" />
      <div className="flex size-16 items-center justify-center rounded-full bg-status-rejected-bg text-status-rejected-fg">
        <ShieldAlert className="size-8" aria-hidden="true" />
      </div>
      <p className="mt-5 font-display text-5xl font-bold tracking-tight text-foreground tabular-nums">
        403
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold">Unauthorized access</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You do not have permission to view this page with your current account role.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button className="rounded-full px-6" render={<Link href="/" />} nativeButton={false}>
          Return Home
        </Button>
        <Button
          variant="outline"
          className="rounded-full px-6"
          render={<Link href={returnPath} />}
          nativeButton={false}
        >
          {user ? "Go to My Dashboard" : "Sign In"}
        </Button>
      </div>
    </main>
  )
}
