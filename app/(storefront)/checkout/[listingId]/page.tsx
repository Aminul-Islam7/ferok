import { notFound, redirect } from "next/navigation"
import { CheckoutForm } from "@/components/marketplace/checkout-form"
import { apiRequest } from "@/lib/api"
import { requireSession } from "@/lib/session"
import type { Listing } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ listingId: string }>
}) {
  const { listingId } = await params
  const session = await requireSession(`/checkout/${listingId}`)

  const res = await Promise.allSettled([apiRequest<Listing>(`/api/listings/${listingId}`)])
  if (res[0].status !== "fulfilled" || !res[0].value) {
    notFound()
  }

  const listing = res[0].value
  if (listing.status === "sold") {
    redirect(`/listings/${listingId}`)
  }
  if (listing.sellerId === session.user.id) {
    redirect(`/listings/${listingId}`)
  }

  const initialAddress =
    typeof (session.user as Record<string, unknown>).address === "string"
      ? ((session.user as Record<string, unknown>).address as string)
      : ""

  return <CheckoutForm listing={listing} initialAddress={initialAddress} />
}
