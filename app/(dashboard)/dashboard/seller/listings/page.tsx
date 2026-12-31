"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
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
import { formatBDT, formatDate, isAllowedImageUrl } from "@/lib/format"
import type { Listing } from "@/lib/types"

export default function SellerListingsPage() {
  const [items, setItems] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Listing[]>("/api/listings/mine?limit=50", { token })
      setItems(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your listings.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Listing[]>("/api/listings/mine?limit=50", { token })
        if (active) setItems(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load your listings.")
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
      await apiRequest(`/api/listings/${deleteTarget._id}`, { method: "DELETE", token })
      setItems((prev) => prev.filter((item) => item._id !== deleteTarget._id))
      toast.success("Listing removed")
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete listing")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">My Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track approval status, views, edits, and sold items. Historical orders remain
            intact when deleting a listing.
          </p>
        </div>
        <Button
          className="rounded-full px-5"
          render={<Link href="/dashboard/seller/listings/create" />}
          nativeButton={false}
        >
          <PlusCircle data-icon="inline-start" aria-hidden="true" />
          Create Listing
        </Button>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={5} cols={6} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Publish your first pre-owned item to start selling on Ferok."
          actionLabel="Create Listing"
          actionHref="/dashboard/seller/listings/create"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Seller listings">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
                          {isAllowedImageUrl(item.images?.[0]) ? (
                            <Image src={item.images[0]} alt="" fill sizes="44px" className="object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate text-sm font-semibold">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{item.categoryName}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold tabular-nums">
                      {formatBDT(item.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="tabular-nums text-sm">{item.views}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(item.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="View listing"
                          render={<Link href={`/listings/${item._id}`} />}
                          nativeButton={false}
                          className="rounded-full"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Edit listing"
                          render={<Link href={`/dashboard/seller/listings/${item._id}/edit`} />}
                          nativeButton={false}
                          className="rounded-full"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Delete listing"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-full text-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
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
        title="Delete this listing?"
        description={`"${deleteTarget?.title || ""}" will be removed from the marketplace. Past order records remain preserved.`}
        confirmLabel="Delete Listing"
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
