import { BecomeSellerPanel } from "@/components/marketplace/become-seller-panel"
import { requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function UserBecomeSellerPage() {
  const session = await requireSession("/dashboard/user/become-seller")
  const user = toHeaderUser(session)!

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Become a Seller</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Submit your business profile and NID for verification to unlock listing creation.
        </p>
      </div>
      <BecomeSellerPanel role={user.role} sellerStatus={user.sellerStatus} />
    </div>
  )
}
