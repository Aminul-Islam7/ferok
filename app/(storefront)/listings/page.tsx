import { Suspense } from "react"
import { ListingsBrowser } from "@/components/marketplace/listings-browser"
import { ListingGridSkeleton } from "@/components/shared/page-skeletons"
import { apiRequest } from "@/lib/api"
import type { Category } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function ListingsPage() {
  const [categoriesRes, locationsRes] = await Promise.allSettled([
    apiRequest<Category[]>("/api/categories"),
    apiRequest<string[]>("/api/listings/locations"),
  ])

  const categories = categoriesRes.status === "fulfilled" ? categoriesRes.value : []
  const locations = locationsRes.status === "fulfilled" ? locationsRes.value : []

  return (
    <Suspense
      fallback={
        <div className="container py-12">
          <ListingGridSkeleton count={6} />
        </div>
      }
    >
      <ListingsBrowser categories={categories} locations={locations} />
    </Suspense>
  )
}
