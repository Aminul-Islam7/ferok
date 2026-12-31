"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MapPin, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Category } from "@/lib/types"

type HomeHeroSearchProps = {
  categories: Category[]
}

export function HomeHeroSearch({ categories }: HomeHeroSearchProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [location, setLocation] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set("search", query.trim())
    if (category && category !== "all") params.set("category", category)
    if (location.trim()) params.set("location", location.trim())
    const qs = params.toString()
    router.push(qs ? `/listings?${qs}` : "/listings")
  }

  return (
    <div className="flex flex-col gap-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-card/95 p-2 shadow-ambient-hover backdrop-blur-md md:flex-row md:items-center md:rounded-full"
        role="search"
      >
        {/* Keyword */}
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search iPhone, laptop, bike, desk..."
            aria-label="Search item title or keyword"
            className="h-11 rounded-full border-0 bg-transparent pl-10 pr-3 shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />

        {/* Category */}
        <div className="md:w-44">
          <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
            <SelectTrigger
              aria-label="Select category"
              className="h-11 w-full rounded-full border-0 bg-transparent px-3 shadow-none focus-visible:ring-0"
            >
              <SelectValue>
                {category === "all"
                  ? "All categories"
                  : categories.find((c) => c.slug === category)?.name || category}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat.slug}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />

        {/* City */}
        <div className="relative md:w-36">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City"
            aria-label="Filter by city"
            className="h-11 rounded-full border-0 bg-transparent pl-9 pr-3 shadow-none focus-visible:ring-0"
          />
        </div>

        <Button type="submit" size="lg" className="h-11 rounded-full px-6">
          Search
        </Button>
      </form>

      {/* Quick Category Jump Links */}
      {categories.length > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat._id}
              href={`/categories/${encodeURIComponent(cat.slug)}`}
              className="rounded-full border border-border/60 bg-card/75 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:border-primary/40 hover:bg-card hover:text-primary"
            >
              {cat.name}
            </Link>
          ))}
          <span className="hidden items-center gap-1 rounded-full bg-card/80 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur-sm sm:inline-flex">
            <span>or press</span>
            <kbd className="rounded bg-surface-subtle px-1.5 py-0.5 font-sans text-[10px] font-medium text-foreground">
              Ctrl K
            </kbd>
          </span>
        </div>
      ) : null}
    </div>
  )
}
