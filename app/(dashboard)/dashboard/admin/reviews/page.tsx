"use client"

import { useCallback, useEffect, useState } from "react"
import { Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import type { Review } from "@/lib/types"

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Review[]>("/api/reviews/admin/all", { token })
      setReviews(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load reviews.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Review[]>("/api/reviews/admin/all", { token })
        if (active) setReviews(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load reviews.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/reviews/${deleteTarget._id}`, {
        method: "DELETE",
        token,
      })
      toast.success("Review removed")
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not remove review")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage Reviews</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor community ratings and remove abusive or fraudulent feedback.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={5} cols={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="max-w-[180px] truncate text-sm font-medium">
                      {r.listing?.title || "—"}
                    </TableCell>
                    <TableCell className="text-sm">{r.reviewer?.name || "—"}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                        <Star className="size-3.5 fill-current" aria-hidden="true" />
                        {r.rating}
                      </span>
                    </TableCell>
                    <TableCell className="min-w-[220px] max-w-[320px] whitespace-normal break-words text-sm text-muted-foreground">
                      {r.comment}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(r.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Delete review"
                        onClick={() => setDeleteTarget(r)}
                        className="rounded-full text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove this review?"
        description="This review will be permanently deleted from the listing and seller rating."
        confirmLabel="Remove Review"
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
