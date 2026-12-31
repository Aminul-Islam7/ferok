import { BecomeSellerPanel } from "@/components/marketplace/become-seller-panel"
import { requireSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function BecomeSellerPage() {
  const session = await requireSession("/become-seller")
  const user = toHeaderUser(session)!

  return (
    <div className="container max-w-3xl py-10 md:py-14">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Start Selling on Ferok
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Get verified once and reach thousands of local buyers looking for dependable
          pre-owned items.
        </p>
      </div>
      <BecomeSellerPanel role={user.role} sellerStatus={user.sellerStatus} />
    </div>
  )
}
