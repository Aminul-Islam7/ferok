"use client"

import { useCallback, useEffect, useState } from "react"
import { RotateCcw, Search } from "lucide-react"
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
import { formatBDT, formatDate, formatShortId } from "@/lib/format"
import type { Order } from "@/lib/types"

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [refundTarget, setRefundTarget] = useState<Order | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const params = new URLSearchParams({ limit: "50" })
      if (search.trim()) params.set("search", search.trim())
      if (statusFilter !== "all") params.set("status", statusFilter)
      const data = await apiRequest<Order[]>(`/api/orders/admin/all?${params.toString()}`, {
        token,
      })
      setOrders(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load orders.")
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
        const data = await apiRequest<Order[]>(`/api/orders/admin/all?${params.toString()}`, { token })
        if (active) setOrders(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load orders.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [search, statusFilter])

  async function confirmRefund() {
    if (!refundTarget) return
    setBusy(true)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/orders/${refundTarget._id}/refund`, {
        method: "PATCH",
        token,
        body: { reason: "Admin processed refund" },
      })
      toast.success("Order refunded")
      setRefundTarget(null)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not refund order")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Manage Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor platform orders by ID, user, or status and process refunds.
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
              placeholder="Order ID or user..."
              className="h-10 w-52 rounded-full pl-9"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="rounded-full">
            Search
          </Button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "shipped", "delivered", "refunded", "cancelled"].map(
          (st) => (
            <Button
              key={st}
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
              className="rounded-full capitalize"
            >
              {st}
            </Button>
          ),
        )}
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
                  <TableHead>Order</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell className="font-mono text-xs tabular-nums">
                      {formatShortId(o._id)}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-sm font-medium">
                      {o.listing?.title || "—"}
                    </TableCell>
                    <TableCell className="text-sm">{o.buyer?.name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {o.seller?.businessName || o.seller?.name || "—"}
                    </TableCell>
                    <TableCell className="font-semibold tabular-nums">
                      {formatBDT(o.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={o.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={o.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(o.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      {o.paymentStatus === "paid" && o.status !== "refunded" ? (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => setRefundTarget(o)}
                          className="rounded-full"
                        >
                          <RotateCcw data-icon="inline-start" aria-hidden="true" />
                          Refund
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => !open && setRefundTarget(null)}
        title="Process order refund?"
        description={`Mark order ${refundTarget ? formatShortId(refundTarget._id) : ""} (${refundTarget ? formatBDT(refundTarget.amount) : ""}) as refunded and relist the item.`}
        confirmLabel="Refund Order"
        destructive
        loading={busy}
        onConfirm={() => void confirmRefund()}
      />
    </div>
  )
}
