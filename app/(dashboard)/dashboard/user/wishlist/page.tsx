"use client"

import { useCallback, useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { ListingCard } from "@/components/marketplace/listing-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { ListingGridSkeleton } from "@/components/shared/page-skeletons"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import type { Listing } from "@/lib/types"

export default function UserWishlistPage() {
  const [items, setItems] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Listing[]>("/api/users/me/wishlist", { token })
      setItems(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load wishlist.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Listing[]>("/api/users/me/wishlist", { token })
        if (active) setItems(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load wishlist.")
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
        <h1 className="font-display text-3xl font-bold tracking-tight">Saved Wishlist</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Items you saved to revisit or purchase later.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <ListingGridSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any listing to save it here."
          actionLabel="Explore Listings"
          actionHref="/listings"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item._id}
              listing={item}
              saved
              onWishlistToggle={(id, isSaved) => {
                if (!isSaved) setItems((prev) => prev.filter((x) => x._id !== id))
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
