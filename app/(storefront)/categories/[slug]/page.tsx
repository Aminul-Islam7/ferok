import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ListingsBrowser } from "@/components/marketplace/listings-browser"
import { ListingGridSkeleton } from "@/components/shared/page-skeletons"
import { apiRequest } from "@/lib/api"
import type { Category } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [catRes, allCatsRes, locRes] = await Promise.allSettled([
    apiRequest<Category>(`/api/categories/${slug}`),
    apiRequest<Category[]>("/api/categories"),
    apiRequest<string[]>("/api/listings/locations"),
  ])

  if (catRes.status !== "fulfilled" || !catRes.value) {
    notFound()
  }

  const category = catRes.value
  const categories = allCatsRes.status === "fulfilled" ? allCatsRes.value : []
  const locations = locRes.status === "fulfilled" ? locRes.value : []

  return (
    <Suspense
      fallback={
        <div className="container py-12">
          <ListingGridSkeleton count={6} />
        </div>
      }
    >
      <ListingsBrowser
        categories={categories}
        locations={locations}
        fixedCategorySlug={category.slug}
        heading={category.name}
        subheading={category.description || `Verified pre-owned items in ${category.name}.`}
      />
    </Suspense>
  )
}
