import { DashboardShell } from "@/components/layout/dashboard-shell"
import { ErrorPanel } from "@/components/shared/error-panel"
import { requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession("/dashboard/user")
  const user = toHeaderUser(session)!

  if (user.isBanned) {
    return (
      <div className="container max-w-xl py-16">
        <ErrorPanel
          title="Account suspended"
          message="Your account is currently suspended. Contact Ferok support for help."
        />
      </div>
    )
  }

  return (
    <DashboardShell section="user" user={user}>
      {children}
    </DashboardShell>
  )
}
