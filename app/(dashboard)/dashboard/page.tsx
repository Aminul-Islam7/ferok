import { redirect } from "next/navigation"
import { getDashboardPathForRole, requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function DashboardRootPage() {
  const session = await requireSession("/dashboard")
  const user = toHeaderUser(session)!
  redirect(getDashboardPathForRole(user.role))
}
