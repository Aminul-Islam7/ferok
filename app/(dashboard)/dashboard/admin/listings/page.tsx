"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { Check, Search, Star, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorPanel } from "@/components/shared/error-panel"
import { TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { formatBDT, isAllowedImageUrl } from "@/lib/format"
import type { Listing } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function AdminListingsPage() {
  const [items, setItems] = useState<Listing[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const params = new URLSearchParams({ limit: "50" })
      if (search.trim()) params.set("search", search.trim())
      if (statusFilter !== "all") params.set("status", statusFilter)
      const data = await apiRequest<Listing[]>(`/api/listings/admin/all?${params.toString()}`, {
        token,
      })
      setItems(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load listings.")
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const params = new URLSearchParams({ limit: "50" })
        if (search.trim()) params.set("search", search.trim())
        if (statusFilter !== "all") params.set("status", statusFilter)
        const data = await apiRequest<Listing[]>(`/api/listings/admin/all?${params.toString()}`, { token })
        if (active) setItems(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load listings.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [search, statusFilter])

  async function updateStatus(id: string, status: "active" | "rejected") {
    setBusyId(id)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/listings/${id}/status`, {
        method: "PATCH",
        token,
        body: { status },
      })
      toast.success(status === "active" ? "Listing approved" : "Listing rejected")
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update status")
    } finally {
      setBusyId(null)
    }
  }

  async function toggleFeatured(listing: Listing) {
    setBusyId(listing._id)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/listings/${listing._id}/featured`, {
        method: "PATCH",
        token,
        body: { isFeatured: !listing.isFeatured },
      })
      toast.success(!listing.isFeatured ? "Marked as featured" : "Removed from featured")
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not toggle featured")
    } finally {
      setBusyId(null)
    }
  }

  async function confirmRemove() {
    if (!deleteTarget) return
    setBusyId(deleteTarget._id)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/listings/${deleteTarget._id}/admin`, {
        method: "DELETE",
        token,
      })
      toast.success("Listing removed")
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete listing")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Manage Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Moderate pending submissions, feature standout items, or remove violations.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void load()
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="h-10 w-52 rounded-full pl-9"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="rounded-full">
            Search
          </Button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "pending", "active", "sold", "rejected"].map((st) => (
          <Button
            key={st}
            size="sm"
            variant={statusFilter === st ? "default" : "outline"}
            onClick={() => setStatusFilter(st)}
            className="rounded-full capitalize"
          >
            {st}
          </Button>
        ))}
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <TableRowsSkeleton rows={6} cols={6} />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
                          {isAllowedImageUrl(item.images?.[0]) ? (
                            <Image src={item.images[0]} alt="" fill sizes="40px" className="object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[200px] truncate text-sm font-semibold">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{item.categoryName}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.seller?.businessName || item.seller?.name || "—"}
                    </TableCell>
                    <TableCell className="font-semibold tabular-nums">
                      {formatBDT(item.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon-xs"
                        variant={item.isFeatured ? "default" : "ghost"}
                        disabled={busyId === item._id}
                        aria-label={item.isFeatured ? "Unfeature listing" : "Feature listing"}
                        onClick={() => void toggleFeatured(item)}
                        className="rounded-full"
                      >
                        <Star className={cn("size-3.5", item.isFeatured && "fill-current")} aria-hidden="true" />
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.status !== "active" && item.status !== "sold" ? (
                          <Button
                            size="xs"
                            disabled={busyId === item._id}
                            onClick={() => void updateStatus(item._id, "active")}
                            className="rounded-full"
                          >
                            <Check data-icon="inline-start" aria-hidden="true" />
                            Approve
                          </Button>
                        ) : null}
                        {item.status === "pending" ? (
                          <Button
                            size="xs"
                            variant="destructive"
                            disabled={busyId === item._id}
                            onClick={() => void updateStatus(item._id, "rejected")}
                            className="rounded-full"
                          >
                            <X data-icon="inline-start" aria-hidden="true" />
                            Reject
                          </Button>
                        ) : null}
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Remove listing"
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
        title="Remove this listing?"
        description={`"${deleteTarget?.title || ""}" will be removed from public view. Historical orders remain intact.`}
        confirmLabel="Remove"
        destructive
        loading={Boolean(busyId && deleteTarget?._id === busyId)}
        onConfirm={() => void confirmRemove()}
      />
    </div>
  )
}
