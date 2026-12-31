"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"

type SearchDialogProps = {
  categories: Category[]
  variant?: "icon" | "bar"
  className?: string
}

const POPULAR_TERMS = ["iPhone", "MacBook", "Camera", "Headphones", "Bike", "Desk"]

export function SearchDialog({
  categories,
  variant = "bar",
  className,
}: SearchDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((prev) => !prev)
        return
      }

      if (
        event.key === "/" &&
        !isEditable &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery("")
  }

  function submitSearch(term: string) {
    const trimmed = term.trim()
    setOpen(false)
    setQuery("")
    router.push(
      trimmed ? `/listings?search=${encodeURIComponent(trimmed)}` : "/listings",
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger
          render={
            variant === "bar" ? (
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Search marketplace listings"
                className={cn(
                  "flex h-10 w-full max-w-xs items-center justify-between gap-2 rounded-full border border-border/80 bg-surface-subtle px-3.5 text-sm text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground",
                  className,
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Search className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Search items...</span>
                </span>
                <kbd className="hidden shrink-0 rounded-md bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground shadow-2xs xl:inline">
                  Ctrl K
                </kbd>
              </button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(true)}
                aria-label="Search marketplace listings"
                className={cn("rounded-full", className)}
              >
                <Search className="size-[18px]" aria-hidden="true" />
              </Button>
            )
          }
        />
        <TooltipContent className="flex items-center gap-2">
          <span>Search listings</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded bg-background/15 px-1.5 py-0.5 font-sans text-[10px] font-medium opacity-90">
              Ctrl K
            </kbd>
            <kbd className="rounded bg-background/15 px-1.5 py-0.5 font-sans text-[10px] font-medium opacity-90">
              /
            </kbd>
          </span>
        </TooltipContent>
      </Tooltip>

      <DialogContent className="overflow-hidden p-6 sm:max-w-xl sm:p-7">
        <DialogHeader className="flex flex-col gap-1.5">
          <DialogTitle className="font-display text-2xl font-bold text-primary sm:text-3xl">
            Find pre-owned goods
          </DialogTitle>
          <DialogDescription>
            Search by title or keyword, or jump straight into a category.
          </DialogDescription>
        </DialogHeader>

        {/* Pill Search Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submitSearch(query)
          }}
          className="mt-2 flex flex-col gap-4"
        >
          <div className="flex h-12 w-full items-center gap-2 rounded-full border border-border bg-card pr-1.5 pl-4 shadow-ambient transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/15 sm:h-13 sm:pl-5">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search phones, laptops, cameras, furniture..."
              aria-label="Search listings by title or keyword"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-primary"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
            <Button type="submit" size="sm" className="h-9 shrink-0 rounded-full px-5 sm:h-10">
              Search
            </Button>
          </div>
        </form>

        {/* Popular Searches */}
        <div className="mt-2 flex flex-col gap-2.5">
          <p className="text-xs font-medium text-muted-foreground">Popular searches</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => submitSearch(term)}
                className="rounded-full bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Live Categories */}
        {categories.length > 0 ? (
          <div className="mt-1 flex flex-col gap-2.5">
            <p className="text-xs font-medium text-muted-foreground">Browse by category</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${encodeURIComponent(cat.slug)}`}
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-border-subtle bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded bg-surface-subtle px-1.5 py-0.5 font-sans font-medium">
              Enter
            </kbd>
            <span>to search</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded bg-surface-subtle px-1.5 py-0.5 font-sans font-medium">
              Esc
            </kbd>
            <span>to close</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded bg-surface-subtle px-1.5 py-0.5 font-sans font-medium">
              D
            </kbd>
            <span>toggle theme</span>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
