"use client"

import { use, useEffect, useState } from "react"
import { ListingForm } from "@/components/dashboard/listing-form"
import { ErrorPanel } from "@/components/shared/error-panel"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import type { Listing } from "@/lib/types"

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Listing>(`/api/listings/${id}`, { token })
        setListing(data)
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load listing.")
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [id])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Edit Listing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update item details, pricing, or images. Confirmed orders remain protected.
        </p>
      </div>
      {loading ? (
        <div className="h-80 animate-pulse rounded-3xl bg-surface-subtle" />
      ) : error || !listing ? (
        <ErrorPanel message={error || "Listing not found."} />
      ) : (
        <ListingForm initialListing={listing} />
      )}
    </div>
  )
}
