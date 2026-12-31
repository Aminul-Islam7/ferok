"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { Button } from "@/components/ui/button"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatDate } from "@/lib/format"
import type { EligibleReviewOrder, Review } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [eligible, setEligible] = useState<EligibleReviewOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const [mine, pending] = await Promise.all([
        apiRequest<Review[]>("/api/reviews/me", { token }),
        apiRequest<EligibleReviewOrder[]>("/api/reviews/eligible", { token }),
      ])
      setReviews(mine)
      setEligible(pending)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load reviews.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const [mine, pending] = await Promise.all([
          apiRequest<Review[]>("/api/reviews/me", { token }),
          apiRequest<EligibleReviewOrder[]>("/api/reviews/eligible", { token }),
        ])
        if (active) { setReviews(mine); setEligible(pending) }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load reviews.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My Reviews</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You can leave one verified review per delivered order.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={4} cols={3} />
      ) : (
        <>
          {eligible.length > 0 ? (
            <section className="rounded-2xl bg-card p-6 shadow-ambient">
              <h2 className="mb-4 font-display text-lg font-semibold">
                Ready to Review ({eligible.length})
              </h2>
              <div className="flex flex-col gap-3">
                {eligible.map((item) => (
                  <div
                    key={item.orderId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-subtle p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.listingTitle}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {item.sellerName} · {formatBDT(item.amount)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      className="rounded-full"
                      render={<Link href={`/dashboard/user/orders/${item.orderId}`} />}
                      nativeButton={false}
                    >
                      <Star data-icon="inline-start" aria-hidden="true" />
                      Leave Review
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="flex flex-col gap-4">
            <h2 className="font-display text-lg font-semibold">Submitted Reviews</h2>
            {reviews.length === 0 ? (
              <EmptyState
                icon={Star}
                title="No reviews submitted yet"
                description="Once an order is marked delivered, you can rate the seller here."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="flex flex-col gap-2.5 rounded-2xl bg-card p-5 shadow-ambient"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-base font-semibold">
                        {review.listing?.title || "Listing"}
                      </p>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "size-4",
                            i < review.rating ? "fill-current" : "opacity-25",
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
