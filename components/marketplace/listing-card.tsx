"use client"

import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, MapPin, Package, Star } from "lucide-react"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatBDT, formatCondition, isAllowedImageUrl } from "@/lib/format"
import type { Listing } from "@/lib/types"
import { WishlistButton } from "./wishlist-button"

type ListingCardProps = {
  listing: Listing
  saved?: boolean
  onWishlistToggle?: (listingId: string, saved: boolean) => void
}

export function ListingCard({ listing, saved = false, onWishlistToggle }: ListingCardProps) {
  const cover = listing.images?.[0] || ""
  const hasImage = isAllowedImageUrl(cover)
  const reviewCount = listing.reviewCount ?? 0
  const avgRating = listing.avgRating ?? 0
  const sellerReviewCount = listing.seller?.reviewCount ?? 0
  const sellerAvgRating = listing.seller?.avgRating ?? 0
  const displayCount = reviewCount > 0 ? reviewCount : sellerReviewCount
  const displayRating = reviewCount > 0 ? avgRating : sellerAvgRating

  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-ambient transition-all duration-200 hover:-translate-y-0.5 hover:shadow-ambient-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        {hasImage ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-10 opacity-40" aria-hidden="true" />
          </div>
        )}

        {/* Condition Pill */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5">
          <StatusBadge
            status={listing.condition}
            label={formatCondition(listing.condition)}
            className="shadow-xs"
          />
          {listing.isFeatured ? (
            <span className="rounded-full bg-brand-accent px-2.5 py-0.5 text-xs font-medium text-white shadow-xs">
              Featured
            </span>
          ) : null}
        </div>

        {/* Wishlist Toggle */}
        <WishlistButton
          listingId={listing._id}
          initialSaved={saved}
          className="absolute top-3 right-3 z-10"
          onToggle={(nextSaved) => onWishlistToggle?.(listing._id, nextSaved)}
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium text-primary">
            {listing.categoryName || "Marketplace"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 truncate">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="max-w-[120px] truncate">{listing.location}</span>
          </span>
        </div>

        <h3 className="line-clamp-1 font-display text-base font-semibold text-foreground transition-colors group-hover:text-primary">
          {listing.title}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <div>
            <p className="font-display text-xl font-bold tracking-tight text-foreground tabular-nums">
              {formatBDT(listing.price)}
            </p>
            {listing.seller?.sellerStatus === "approved" ? (
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="max-w-[150px] truncate">
                  {listing.seller.businessName || listing.seller.name}
                </span>
              </p>
            ) : null}
          </div>

          {displayCount > 0 ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-foreground tabular-nums"
              title={reviewCount > 0 ? "Item rating" : "Seller rating"}
              aria-label={`Rated ${displayRating} out of 5 from ${displayCount} ${displayCount === 1 ? "review" : "reviews"}`}
            >
              <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              <span>{displayRating}</span>
              <span className="text-muted-foreground">({displayCount})</span>
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
