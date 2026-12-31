import { notFound } from "next/navigation"
import { ListingDetailView } from "@/components/marketplace/listing-detail-view"
import { apiRequest } from "@/lib/api"
import type { Listing, Review } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [listingRes, reviewsRes] = await Promise.allSettled([
    apiRequest<Listing>(`/api/listings/${id}`),
    apiRequest<Review[]>(`/api/reviews/listing/${id}`),
  ])

  if (listingRes.status !== "fulfilled" || !listingRes.value) {
    notFound()
  }

  const listing = listingRes.value
  const reviews = reviewsRes.status === "fulfilled" ? reviewsRes.value : []

  let sellerReviews: Review[] = []
  if (listing.sellerId && reviews.length === 0) {
    try {
      const sellerRes = await apiRequest<{ items: Review[] }>(
        `/api/reviews/seller/${listing.sellerId}`,
      )
      sellerReviews = sellerRes.items || []
    } catch {
      sellerReviews = []
    }
  }

  return (
    <ListingDetailView
      listing={listing}
      reviews={reviews}
      sellerReviews={sellerReviews}
    />
  )
}
