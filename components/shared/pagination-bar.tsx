"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

type PaginationBarProps = {
  page: number
  totalPages: number
  onPageChange: (nextPage: number) => void
}

export function PaginationBar({ page, totalPages, onPageChange }: PaginationBarProps) {
  if (totalPages <= 1) return null

  const pages: number[] = []
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i)
    }
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 pt-6"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft data-icon="inline-start" aria-hidden="true" />
        Previous
      </Button>

      <div className="flex items-center gap-1">
        {pages.map((num, idx) => {
          const prev = pages[idx - 1]
          const showGap = prev !== undefined && num - prev > 1
          return (
            <span key={num} className="inline-flex items-center gap-1">
              {showGap ? (
                <span className="px-1 text-sm text-muted-foreground">…</span>
              ) : null}
              <Button
                variant={num === page ? "default" : "ghost"}
                size="icon-sm"
                className="tabular-nums"
                aria-current={num === page ? "page" : undefined}
                onClick={() => onPageChange(num)}
              >
                {num}
              </Button>
            </span>
          )
        })}
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight data-icon="inline-end" aria-hidden="true" />
      </Button>
    </nav>
  )
}
