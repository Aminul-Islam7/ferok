"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Calendar,
  Eye,
  Loader2,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
} from "lucide-react"
import { toast } from "sonner"
import { StatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError } from "@/lib/api"
import { authClient, getClientJwtToken } from "@/lib/auth-client"
import {
  formatBDT,
  formatCondition,
  formatDate,
  getInitials,
  isAllowedImageUrl,
} from "@/lib/format"
import type { Listing, Review } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ListingCard } from "./listing-card"
import { WishlistButton } from "./wishlist-button"

type ListingDetailViewProps = {
  listing: Listing
  reviews: Review[]
  sellerReviews?: Review[]
}

export function ListingDetailView({
  listing,
  reviews,
  sellerReviews = [],
}: ListingDetailViewProps) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const images = listing.images.filter(isAllowedImageUrl)
  const [activeIndex, setActiveIndex] = useState(0)
  const [views, setViews] = useState(listing.views)
  const [msgOpen, setMsgOpen] = useState(false)
  const [msgText, setMsgText] = useState("")
  const [sendingMsg, setSendingMsg] = useState(false)

  useEffect(() => {
    void apiRequest<{ views: number }>(`/api/listings/${listing._id}/view`, {
      method: "POST",
    })
      .then((res) => setViews(res.views))
      .catch(() => undefined)
  }, [listing._id])

  const isSold = listing.status === "sold"
  const isOwner = Boolean(session?.user?.id && listing.sellerId === session.user.id)
  const currentImage = images[activeIndex] || ""

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${listing._id}`)}`)
      return
    }
    if (!msgText.trim()) return

    setSendingMsg(true)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/messages/listing/${listing._id}`, {
        method: "POST",
        token,
        body: { text: msgText.trim() },
      })
      toast.success("Message sent to seller")
      setMsgText("")
      setMsgOpen(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not send message")
    } finally {
      setSendingMsg(false)
    }
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link href="/listings" className="hover:text-foreground">
          Listings
        </Link>
        {listing.categorySlug ? (
          <>
            <span>/</span>
            <Link
              href={`/categories/${listing.categorySlug}`}
              className="hover:text-foreground"
            >
              {listing.categoryName}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="max-w-[260px] truncate text-foreground">{listing.title}</span>
      </nav>

      {/* Main 2-column layout */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Gallery & Details */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-surface-subtle shadow-ambient">
            {currentImage ? (
              <Image
                src={currentImage}
                alt={listing.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <Package className="size-12 opacity-40" aria-hidden="true" />
              </div>
            )}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <StatusBadge status={listing.condition} label={formatCondition(listing.condition)} />
              {isSold ? <StatusBadge status="sold" /> : null}
            </div>
          </div>

          {images.length > 1 ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-subtle transition-all",
                    idx === activeIndex
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "opacity-75 hover:opacity-100",
                  )}
                >
                  <Image
                    src={img}
                    alt={`${listing.title} preview ${idx + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}

          {/* Description */}
          <div className="rounded-2xl bg-card p-6 shadow-ambient">
            <h2 className="font-display text-xl font-semibold">About this item</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
              {listing.description}
            </p>
          </div>

          {/* Item Specifics */}
          <div className="rounded-2xl bg-card p-6 shadow-ambient">
            <h2 className="font-display text-xl font-semibold">Item Details</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-surface-subtle p-3.5">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Tag className="size-3.5" aria-hidden="true" />
                  Category
                </dt>
                <dd className="mt-1 text-sm font-semibold">{listing.categoryName || "—"}</dd>
              </div>
              <div className="rounded-xl bg-surface-subtle p-3.5">
                <dt className="text-xs text-muted-foreground">Condition</dt>
                <dd className="mt-1 text-sm font-semibold">
                  {formatCondition(listing.condition)}
                </dd>
              </div>
              <div className="rounded-xl bg-surface-subtle p-3.5">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Location
                </dt>
                <dd className="mt-1 text-sm font-semibold">{listing.location}</dd>
              </div>
              <div className="rounded-xl bg-surface-subtle p-3.5">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="size-3.5" aria-hidden="true" />
                  Listed
                </dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums">
                  {formatDate(listing.createdAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl bg-card p-6 shadow-ambient">
            {(() => {
              const showingSellerReviews = reviews.length === 0 && sellerReviews.length > 0
              const displayedReviews = showingSellerReviews ? sellerReviews : reviews
              return (
                <>
                  <h2 className="font-display text-xl font-semibold">
                    {showingSellerReviews ? "Seller Reviews" : "Buyer Reviews"}{" "}
                    <span className="text-base font-normal text-muted-foreground tabular-nums">
                      ({displayedReviews.length})
                    </span>
                  </h2>
                  {showingSellerReviews ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Verified feedback from this seller&apos;s previous delivered orders.
                    </p>
                  ) : null}
                  {displayedReviews.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      No reviews yet. Verified feedback appears after delivery.
                    </p>
                  ) : (
                    <div className="mt-4 flex flex-col gap-4">
                      {displayedReviews.map((review) => (
                        <div
                          key={review._id}
                          className="rounded-xl bg-surface-subtle p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">
                              {review.reviewer?.name || "Verified Buyer"}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          {showingSellerReviews && review.listing?.title ? (
                            <p className="mt-0.5 text-xs text-primary">
                              {review.listing.title}
                            </p>
                          ) : null}
                          <div className="mt-1 flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  "size-3.5",
                                  i < review.rating ? "fill-current" : "opacity-25",
                                )}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-sm text-foreground">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )
            })()}
          </div>
        </div>

        {/* Right: Sticky Buy Box */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 flex flex-col gap-5">
            <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-ambient">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {listing.categoryName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                  <Eye className="size-3.5" aria-hidden="true" />
                  {views} views
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {listing.title}
              </h1>

              <p className="font-display text-4xl font-bold tracking-tight text-primary tabular-nums">
                {formatBDT(listing.price)}
              </p>

              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {listing.location}
              </p>

              {/* Actions */}
              <div className="flex flex-col gap-2.5 pt-2">
                {isSold ? (
                  <Button size="lg" disabled className="h-12 w-full rounded-full">
                    Sold Out
                  </Button>
                ) : isOwner ? (
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-12 w-full rounded-full"
                    render={<Link href={`/dashboard/seller/listings/${listing._id}/edit`} />}
                    nativeButton={false}
                  >
                    Manage Your Listing
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="h-12 w-full rounded-full text-base"
                    render={<Link href={`/checkout/${listing._id}`} />}
                    nativeButton={false}
                  >
                    <ShoppingCart data-icon="inline-start" aria-hidden="true" />
                    Buy Now
                  </Button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <WishlistButton listingId={listing._id} variant="outline" className="h-11" />
                  {!isOwner ? (
                    <Dialog open={msgOpen} onOpenChange={setMsgOpen}>
                      <DialogTrigger
                        render={
                          <Button variant="outline" className="h-11 rounded-full">
                            <MessageSquare data-icon="inline-start" aria-hidden="true" />
                            Message
                          </Button>
                        }
                      />
                      <DialogContent className="overflow-hidden sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle className="font-display text-xl">
                            Message Seller
                          </DialogTitle>
                          <DialogDescription>
                            Ask about condition, accessories, or delivery for{" "}
                            {listing.title}.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSendMessage} className="flex flex-col gap-4">
                          <Textarea
                            value={msgText}
                            onChange={(e) => setMsgText(e.target.value)}
                            placeholder="Hi, is this still available?"
                            rows={4}
                            required
                            className="rounded-xl"
                          />
                          <Button
                            type="submit"
                            disabled={sendingMsg || !msgText.trim()}
                            className="rounded-full"
                          >
                            {sendingMsg ? (
                              <>
                                <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                                Sending...
                              </>
                            ) : (
                              "Send Message"
                            )}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  ) : null}
                </div>
              </div>

              {/* Trust Strip */}
              <div className="mt-1 flex items-center gap-2 rounded-xl bg-surface-subtle p-3 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Prices are verified server-side on Stripe Checkout with full order tracking.
                </span>
              </div>
            </div>

            {/* Seller Card */}
            {listing.seller ? (
              <div className="flex flex-col gap-3 rounded-3xl bg-card p-6 shadow-ambient">
                <div className="flex items-center gap-3.5">
                  <Avatar className="size-12">
                    <AvatarImage
                      src={listing.seller.profileImage || undefined}
                      alt={listing.seller.businessName || listing.seller.name}
                    />
                    <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                      {getInitials(listing.seller.businessName || listing.seller.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 font-display text-base font-semibold">
                      <span className="truncate">
                        {listing.seller.businessName || listing.seller.name}
                      </span>
                      {listing.seller.sellerStatus === "approved" ? (
                        <BadgeCheck
                          className="size-4 shrink-0 text-primary"
                          aria-label="Verified Seller"
                        />
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {listing.seller.reviewCount
                        ? `${listing.seller.avgRating} ★ (${listing.seller.reviewCount} reviews)`
                        : "New verified seller"}
                    </p>
                  </div>
                </div>
                {listing.seller.businessDescription ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {listing.seller.businessDescription}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Related Listings */}
      {listing.related && listing.related.length > 0 ? (
        <section className="mt-16 border-t border-border-subtle pt-12">
          <h2 className="mb-6 font-display text-2xl font-bold tracking-tight">
            Similar Listings
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listing.related.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
