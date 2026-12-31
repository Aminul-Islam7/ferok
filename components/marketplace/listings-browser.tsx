"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { ListingGridSkeleton } from "@/components/shared/page-skeletons"
import { PaginationBar } from "@/components/shared/pagination-bar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { apiRequestFull, ApiError, type PaginationMeta } from "@/lib/api"
import type { Category, Listing } from "@/lib/types"
import { ListingCard } from "./listing-card"

const CONDITION_OPTIONS = [
  { value: "new", label: "Brand new" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
]

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "views", label: "Most viewed" },
]

type ListingsBrowserProps = {
  categories: Category[]
  locations: string[]
  fixedCategorySlug?: string
  heading?: string
  subheading?: string
}

export function ListingsBrowser({
  categories,
  locations,
  fixedCategorySlug,
  heading = "Browse Listings",
  subheading = "Filter verified pre-owned goods by category, condition, price, and location.",
}: ListingsBrowserProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const activeSearch = searchParams.get("search") || ""
  const activeCategory = fixedCategorySlug || searchParams.get("category") || "all"
  const activeConditionRaw = searchParams.get("condition") || ""
  const activeConditions = activeConditionRaw ? activeConditionRaw.split(",").filter(Boolean) : []
  const activeLocation = searchParams.get("location") || "all"
  const activeMinPrice = searchParams.get("minPrice") || ""
  const activeMaxPrice = searchParams.get("maxPrice") || ""
  const activeSort = searchParams.get("sort") || "newest"
  const activePage = Math.max(1, Number(searchParams.get("page") || "1") || 1)

  const [searchInput, setSearchInput] = useState(activeSearch)
  const [minInput, setMinInput] = useState(activeMinPrice)
  const [maxInput, setMaxInput] = useState(activeMaxPrice)
  const [mobileOpen, setMobileOpen] = useState(false)

  const [items, setItems] = useState<Listing[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 9, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString())
      for (const [key, val] of Object.entries(patch)) {
        if (!val || val === "all") next.delete(key)
        else next.set(key, val)
      }
      if (!("page" in patch)) next.delete("page")
      const qs = next.toString()
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const fetchListings = useCallback(() => {
    setLoading(true)
    setError("")
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function run() {
      try {
        const params = new URLSearchParams()
        params.set("page", String(activePage))
        params.set("limit", "9")
        if (activeSearch) params.set("search", activeSearch)
        if (activeCategory && activeCategory !== "all") params.set("category", activeCategory)
        if (activeConditionRaw) params.set("condition", activeConditionRaw)
        if (activeLocation && activeLocation !== "all") params.set("location", activeLocation)
        if (activeMinPrice) params.set("minPrice", activeMinPrice)
        if (activeMaxPrice) params.set("maxPrice", activeMaxPrice)
        if (activeSort) params.set("sort", activeSort)

        const envelope = await apiRequestFull<Listing[]>(`/api/listings?${params.toString()}`)
        if (cancelled) return
        setItems(envelope.data)
        if (envelope.meta) setMeta(envelope.meta)
        setError("")
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof ApiError ? err.message : "Could not load marketplace listings.",
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [
    activePage,
    activeSearch,
    activeCategory,
    activeConditionRaw,
    activeLocation,
    activeMinPrice,
    activeMaxPrice,
    activeSort,
    reloadKey,
  ])

  function handleConditionToggle(value: string, checked: boolean) {
    const set = new Set(activeConditions)
    if (checked) set.add(value)
    else set.delete(value)
    updateParams({ condition: set.size ? [...set].join(",") : null })
  }

  function handleResetFilters() {
    setSearchInput("")
    setMinInput("")
    setMaxInput("")
    router.push(pathname, { scroll: false })
    setMobileOpen(false)
  }

  const filterControls = (
    <div className="flex flex-col gap-6">
      {/* Keyword Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateParams({ search: searchInput.trim() || null })
          setMobileOpen(false)
        }}
        className="flex flex-col gap-2"
      >
        <Label htmlFor="filter-search">Search</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="filter-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Title or keyword..."
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <Button type="submit" size="sm" variant="secondary" className="w-full rounded-full">
          Apply search
        </Button>
      </form>

      {/* Category */}
      {!fixedCategorySlug ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-category">Category</Label>
          <Select
            value={activeCategory}
            onValueChange={(val) => updateParams({ category: val })}
          >
            <SelectTrigger id="filter-category" className="h-10 w-full rounded-xl">
              <SelectValue placeholder="All categories">
                {activeCategory === "all"
                  ? "All categories"
                  : categories.find((c) => c.slug === activeCategory)?.name || activeCategory}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat.slug}>
                    {cat.name} ({cat.listingCount})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {/* Price Range */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateParams({
            minPrice: minInput.trim() || null,
            maxPrice: maxInput.trim() || null,
          })
          setMobileOpen(false)
        }}
        className="flex flex-col gap-2"
      >
        <Label>Price Range (BDT)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            placeholder="Min ৳"
            aria-label="Minimum price"
            className="h-10 rounded-xl tabular-nums"
          />
          <Input
            type="number"
            min={0}
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            placeholder="Max ৳"
            aria-label="Maximum price"
            className="h-10 rounded-xl tabular-nums"
          />
        </div>
        <Button type="submit" size="sm" variant="secondary" className="w-full rounded-full">
          Apply price
        </Button>
      </form>

      {/* Condition */}
      <div className="flex flex-col gap-2.5">
        <Label>Condition</Label>
        <div className="flex flex-col gap-2">
          {CONDITION_OPTIONS.map((opt) => {
            const checked = activeConditions.includes(opt.value)
            return (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(val) => handleConditionToggle(opt.value, Boolean(val))}
                />
                <span>{opt.label}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Location */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="filter-location">Location</Label>
        <Select
          value={activeLocation}
          onValueChange={(val) => updateParams({ location: val })}
        >
          <SelectTrigger id="filter-location" className="h-10 w-full rounded-xl">
            <SelectValue placeholder="All locations">
              {activeLocation === "all" ? "All locations" : activeLocation}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleResetFilters}
        className="w-full rounded-full text-muted-foreground"
      >
        <RotateCcw data-icon="inline-start" aria-hidden="true" />
        Reset all filters
      </Button>
    </div>
  )

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {heading}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{subheading}</p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mobile Filter Sheet */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" className="rounded-full lg:hidden">
                  <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
                  Filters
                </Button>
              }
            />
            <SheetContent side="left" className="w-[86vw] max-w-xs overflow-y-auto p-5">
              <SheetHeader className="mb-4 p-0">
                <SheetTitle className="font-display text-xl">Filter Listings</SheetTitle>
                <SheetDescription>Narrow down marketplace results.</SheetDescription>
              </SheetHeader>
              {filterControls}
            </SheetContent>
          </Sheet>

          {/* Sort */}
          <Select value={activeSort} onValueChange={(val) => updateParams({ sort: val })}>
            <SelectTrigger aria-label="Sort listings" className="h-10 w-44 rounded-full bg-card">
              <SelectValue>
                {SORT_OPTIONS.find((opt) => opt.value === activeSort)?.label || "Newest first"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl bg-card p-5 shadow-ambient">
            {filterControls}
          </div>
        </aside>

        {/* Results */}
        <div className="flex flex-col gap-5 lg:col-span-9">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="tabular-nums">
              {loading
                ? "Loading listings..."
                : `${meta.total} ${meta.total === 1 ? "listing" : "listings"} found`}
            </span>
            {meta.totalPages > 1 ? (
              <span className="tabular-nums">
                Page {meta.page} of {meta.totalPages}
              </span>
            ) : null}
          </div>

          {error ? (
            <ErrorPanel message={error} onRetry={() => void fetchListings()} />
          ) : loading ? (
            <ListingGridSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No matching listings"
              description="Try broadening your price range, clearing keywords, or switching categories."
              actionLabel="Reset filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((listing) => (
                  <ListingCard key={listing._id} listing={listing} />
                ))}
              </div>
              <PaginationBar
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(nextPage) => {
                  updateParams({ page: String(nextPage) })
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
