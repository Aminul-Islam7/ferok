import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Layers } from "lucide-react"
import { isAllowedImageUrl } from "@/lib/format"
import type { Category } from "@/lib/types"

type CategoryCardProps = {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  const hasImage = isAllowedImageUrl(category.image)
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-ambient transition-shadow duration-200 hover:shadow-ambient-hover"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        {hasImage ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Layers className="size-8 opacity-40" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 items-center justify-between gap-2 p-3.5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-semibold text-foreground sm:text-base">
            {category.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            {category.listingCount} {category.listingCount === 1 ? "listing" : "listings"}
          </p>
        </div>
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
