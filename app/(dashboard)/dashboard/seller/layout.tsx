import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/layout/dashboard-shell"
import { BecomeSellerPanel } from "@/components/marketplace/become-seller-panel"
import { ErrorPanel } from "@/components/shared/error-panel"
import { requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession("/dashboard/seller")
  const user = toHeaderUser(session)!

  if (user.isBanned) {
    return (
      <div className="container max-w-xl py-16">
        <ErrorPanel
          title="Account suspended"
          message="Your seller account is currently suspended. Contact Ferok support."
        />
      </div>
    )
  }

  if (user.role !== "seller" && user.role !== "admin") {
    redirect("/unauthorized")
  }

  if (user.role === "seller" && user.sellerStatus !== "approved") {
    return (
      <DashboardShell section="user" user={user}>
        <div className="flex max-w-3xl flex-col gap-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Seller Verification Status
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Seller dashboard tools unlock once an admin approves your application.
            </p>
          </div>
          <BecomeSellerPanel
            role={user.role}
            sellerStatus={user.sellerStatus}
            redirectOnApproved={false}
          />
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell section="seller" user={user}>
      {children}
    </DashboardShell>
  )
}
