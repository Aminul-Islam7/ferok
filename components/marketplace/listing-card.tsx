"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, MapPin, Package } from "lucide-react"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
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

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-ambient transition-shadow duration-200 hover:shadow-ambient-hover">
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        <Link href={`/listings/${listing._id}`} className="block size-full">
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
        </Link>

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
          className="absolute top-3 right-3"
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

        <Link href={`/listings/${listing._id}`} className="group/title">
          <h3 className="line-clamp-1 font-display text-base font-semibold text-foreground transition-colors group-hover/title:text-primary">
            {listing.title}
          </h3>
        </Link>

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
                <BadgeCheck className="size-3.5 text-primary" aria-hidden="true" />
                <span className="max-w-[130px] truncate">
                  {listing.seller.businessName || listing.seller.name}
                </span>
              </p>
            ) : null}
          </div>

          <Button
            variant="secondary"
            size="sm"
            className="shrink-0 rounded-full"
            render={<Link href={`/listings/${listing._id}`} />}
            nativeButton={false}
          >
            View
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  )
}
