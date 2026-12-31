import { CategoryCard } from "@/components/marketplace/category-card"
import { EmptyState } from "@/components/shared/empty-state"
import { apiRequest } from "@/lib/api"
import type { Category } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function CategoriesPage() {
  const res = await Promise.allSettled([apiRequest<Category[]>("/api/categories")])
  const categories = res[0].status === "fulfilled" ? res[0].value : []

  return (
    <div className="container py-10 md:py-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Browse by Category
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Explore pre-owned electronics, furniture, vehicles, books, fashion, and home
          appliances from verified local sellers.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((cat) => (
            <CategoryCard key={cat._id} category={cat} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No categories found"
          description="Active marketplace categories will appear here shortly."
          actionLabel="Browse All Listings"
          actionHref="/listings"
        />
      )}
    </div>
  )
}
