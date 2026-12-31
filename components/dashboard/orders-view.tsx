"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { CheckCircle2, Eye, FileDown, Package, Truck } from "lucide-react"
import { toast } from "sonner"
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
import { formatBDT, formatDate, formatShortId, isAllowedImageUrl } from "@/lib/format"
import { downloadOrderReceiptPdf } from "@/lib/receipt"
import type { Order } from "@/lib/types"

type OrdersViewProps = {
  mode: "purchases" | "sales"
  detailBasePath: string
}

export function OrdersView({ mode, detailBasePath }: OrdersViewProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  const endpoint = mode === "sales" ? "/api/orders/my-sales" : "/api/orders/my-purchases"

  const loadOrders = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Order[]>(endpoint, { token })
      setOrders(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load orders.")
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Order[]>(endpoint, { token })
        if (active) setOrders(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load orders.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [endpoint])

  async function runAction(orderId: string, action: "ship" | "deliver") {
    setBusyId(orderId)
    try {
      const token = await getClientJwtToken()
      await apiRequest(`/api/orders/${orderId}/${action}`, {
        method: "PATCH",
        token,
      })
      toast.success(action === "ship" ? "Marked as shipped" : "Marked as delivered")
      await loadOrders()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update order")
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <TableRowsSkeleton rows={5} cols={6} />
  if (error) return <ErrorPanel message={error} onRetry={() => void loadOrders()} />

  if (!orders.length) {
    return (
      <EmptyState
        icon={Package}
        title={mode === "sales" ? "No sales yet" : "No orders yet"}
        description={
          mode === "sales"
            ? "Orders from buyers purchasing your approved listings will appear here."
            : "Browse verified pre-owned items to place your first order."
        }
        actionLabel={mode === "sales" ? "My Listings" : "Browse Listings"}
        actionHref={mode === "sales" ? "/dashboard/seller/listings" : "/listings"}
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Orders table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>{mode === "sales" ? "Buyer" : "Seller"}</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => {
              const img = order.listing?.image || ""
              const counterparty =
                mode === "sales"
                  ? order.buyer?.name || "Buyer"
                  : order.seller?.businessName || order.seller?.name || "Seller"
              return (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs font-medium tabular-nums">
                    {formatShortId(order._id)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
                        {isAllowedImageUrl(img) ? (
                          <Image src={img} alt="" fill sizes="40px" className="object-cover" />
                        ) : null}
                      </div>
                      <span className="max-w-[180px] truncate text-sm font-medium">
                        {order.listing?.title || "Listing"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{counterparty}</TableCell>
                  <TableCell className="font-semibold tabular-nums">
                    {formatBDT(order.amount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {mode === "sales" &&
                      order.paymentStatus === "paid" &&
                      order.status === "confirmed" ? (
                        <Button
                          size="xs"
                          disabled={busyId === order._id}
                          onClick={() => void runAction(order._id, "ship")}
                          className="rounded-full"
                        >
                          <Truck data-icon="inline-start" aria-hidden="true" />
                          Ship
                        </Button>
                      ) : null}

                      {order.paymentStatus === "paid" &&
                      (order.status === "shipped" ||
                        (mode === "sales" && order.status === "confirmed")) ? (
                        <Button
                          size="xs"
                          variant="secondary"
                          disabled={busyId === order._id}
                          onClick={() => void runAction(order._id, "deliver")}
                          className="rounded-full"
                        >
                          <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
                          Delivered
                        </Button>
                      ) : null}

                      {order.paymentStatus === "paid" ? (
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label="Download receipt"
                          onClick={() => downloadOrderReceiptPdf(order)}
                          className="rounded-full"
                        >
                          <FileDown className="size-3.5" aria-hidden="true" />
                        </Button>
                      ) : null}

                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label="View order details"
                        render={<Link href={`${detailBasePath}/${order._id}`} />}
                        nativeButton={false}
                        className="rounded-full"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
