"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MapPin, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function HomeHeroSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [location, setLocation] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set("search", query.trim())
    if (location.trim()) params.set("location", location.trim())
    const qs = params.toString()
    router.push(qs ? `/listings?${qs}` : "/listings")
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-2xl bg-card p-2 shadow-ambient-hover sm:flex-row sm:items-center sm:rounded-full"
      role="search"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What are you looking for?"
          aria-label="Search item title or keyword"
          className="h-11 rounded-full border-0 bg-transparent pl-10 pr-3 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />

      <div className="relative sm:w-44">
        <MapPin
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or area"
          aria-label="Filter by city or area"
          className="h-11 rounded-full border-0 bg-transparent pl-10 pr-3 shadow-none focus-visible:ring-0"
        />
      </div>

      <Button type="submit" size="lg" className="h-11 rounded-full px-6">
        Search
      </Button>
    </form>
  )
}
