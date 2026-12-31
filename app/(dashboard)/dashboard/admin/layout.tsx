import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/layout/dashboard-shell"
import { requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession("/dashboard/admin")
  const user = toHeaderUser(session)!

  if (user.role !== "admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell section="admin" user={user}>
      {children}
    </DashboardShell>
  )
}
