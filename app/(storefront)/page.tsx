import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from "lucide-react"
import { CategoryCard } from "@/components/marketplace/category-card"
import { HomeHeroSearch } from "@/components/marketplace/home-hero-search"
import { ListingCard } from "@/components/marketplace/listing-card"
import { EmptyState } from "@/components/shared/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { apiRequest } from "@/lib/api"
import { formatDate, getInitials } from "@/lib/format"
import type { Category, Listing, Review } from "@/lib/types"

export const dynamic = "force-dynamic"

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Sign up as a buyer to start shopping immediately, or register as a seller for admin verification.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "List or browse items",
    description:
      "Verified sellers publish photos, condition, and pricing. Buyers search with real filters and AI help.",
    icon: ShoppingBag,
  },
  {
    step: "03",
    title: "Pay securely online",
    description:
      "Check out safely via Stripe with server-verified pricing and duplicate-payment protection.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Receive & review",
    description:
      "Confirm delivery once your item arrives and leave a verified rating to build community trust.",
    icon: Star,
  },
]

const WHY_CHOOSE = [
  {
    title: "Verified Sellers",
    description: "Every seller submits business details and ID reviewed by our admin team before listing.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated Listings",
    description: "New items stay pending until screened for clarity, fair descriptions, and policy safety.",
    icon: ShieldCheck,
  },
  {
    title: "Secure Payments",
    description: "Stripe checkout verifies prices directly from MongoDB and logs immutable transaction records.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    description: "Only confirmed delivered orders can submit ratings—one honest review per transaction.",
    icon: CheckCircle2,
  },
  {
    title: "AI Shopping Assistant",
    description: "Ask Ferok Assistant to match real listings to your budget, city, and preferred condition.",
    icon: Sparkles,
  },
]

export default async function HomePage() {
  const [featuredRes, categoriesRes, reviewsRes] = await Promise.allSettled([
    apiRequest<Listing[]>("/api/listings/featured?limit=6"),
    apiRequest<Category[]>("/api/categories"),
    apiRequest<Review[]>("/api/reviews/featured?limit=3"),
  ])

  const featuredListings = featuredRes.status === "fulfilled" ? featuredRes.value : []
  const categories = categoriesRes.status === "fulfilled" ? categoriesRes.value.slice(0, 8) : []
  const testimonials = reviewsRes.status === "fulfilled" ? reviewsRes.value : []

  return (
    <div className="flex flex-col">
      {/* Hero Banner — Direct Marketplace Search */}
      <section className="relative overflow-hidden border-b border-border-subtle">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-marketplace.jpg"
            alt="Pre-owned camera, laptop, headphones, and curated everyday essentials"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="hero-veil absolute inset-0" aria-hidden="true" />
        </div>

        <div className="container relative pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Buy &amp; sell verified pre-owned goods.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-foreground/80">
              Search approved local listings by item, category, or city — checkout safely
              with Stripe.
            </p>

            {/* Functional Marketplace Search Bar + Quick Category Links */}
            <div className="w-full pt-1">
              <HomeHeroSearch categories={categories} />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                size="lg"
                className="h-11 rounded-full px-6"
                render={<Link href="/become-seller" />}
                nativeButton={false}
              >
                <Store className="size-4" aria-hidden="true" />
                <span>Start Selling</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-11 rounded-full bg-card/85 px-6 backdrop-blur-sm"
                render={<Link href="/listings" />}
                nativeButton={false}
              >
                <span>Explore Listings</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container py-14 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Popular Categories
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Browse curated second-hand categories across Bangladesh.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="rounded-full"
            render={<Link href="/categories" />}
            nativeButton={false}
          >
            All categories
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Categories unavailable"
            description="Check back shortly while we refresh active marketplace categories."
            actionLabel="Browse Listings"
            actionHref="/listings"
          />
        )}
      </section>

      {/* Featured Listings */}
      <section className="bg-surface-subtle/60 py-14 md:py-20">
        <div className="container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Featured Listings
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Approved picks highlighted from verified Ferok sellers.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full bg-card"
              render={<Link href="/listings" />}
              nativeButton={false}
            >
              Browse all
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>

          {featuredListings.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredListings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No featured listings yet"
              description="Explore the full marketplace to discover newly approved pre-owned items."
              actionLabel="Explore Listings"
              actionHref="/listings"
            />
          )}
        </div>
      </section>

      {/* How Ferok Works */}
      <section className="container py-14 md:py-20">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            How Ferok Works
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            From listing to verified review in four clear, accountable steps.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="flex flex-col gap-3 rounded-2xl bg-card p-6 shadow-ambient"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-bold text-muted-foreground/40 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Why Choose Ferok */}
      <section className="bg-surface-subtle/60 py-14 md:py-20">
        <div className="container grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Why Choose Ferok?
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Informal social media buy-and-sell groups leave buyers guessing. Ferok replaces
              chaos with seller vetting, structured search, secure online checkout, and real
              transaction history.
            </p>
            <div className="relative mt-2 aspect-[16/10] w-full overflow-hidden rounded-2xl shadow-ambient">
              <Image
                src="/images/community-story.jpg"
                alt="Two community members completing a friendly second-hand item handoff"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE.map((benefit, idx) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className={`flex flex-col gap-2.5 rounded-2xl bg-card p-5 shadow-ambient ${
                    idx === WHY_CHOOSE.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-accent-soft text-brand-accent">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold">{benefit.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      {testimonials.length > 0 ? (
        <section className="container py-14 md:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Trusted by Buyers &amp; Sellers
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Verified feedback from delivered Ferok orders.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((review) => (
              <article
                key={review._id}
                className="flex h-full flex-col gap-4 rounded-2xl bg-card p-6 shadow-ambient"
              >
                <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`size-4 ${idx < review.rating ? "fill-current" : "opacity-25"}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div className="flex items-center gap-3 border-t border-border-subtle pt-4">
                  <Avatar className="size-9">
                    <AvatarImage
                      src={review.reviewer?.profileImage || undefined}
                      alt={review.reviewer?.name || "Buyer"}
                    />
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {getInitials(review.reviewer?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {review.reviewer?.name || "Verified Buyer"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground tabular-nums">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* Sell CTA Band */}
      <section className="container pb-16 md:pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-stonepine-900 px-8 py-12 text-stonepine-50 shadow-ambient sm:flex-row sm:items-center md:px-12 md:py-14 dark:bg-pine-900">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Turn unused gear into value.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stonepine-300 sm:text-base">
              Apply for a verified seller account in minutes, publish moderated listings,
              and receive secure Stripe payouts from serious buyers.
            </p>
          </div>
          <Button
            size="lg"
            className="h-12 shrink-0 rounded-full bg-pine-400 px-7 font-semibold text-stonepine-950 hover:bg-pine-300"
            render={<Link href="/become-seller" />}
            nativeButton={false}
          >
            Start Selling
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </section>
    </div>
  )
}
