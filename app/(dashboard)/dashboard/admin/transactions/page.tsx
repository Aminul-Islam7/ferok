"use client"

import { useCallback, useEffect, useState } from "react"
import { ReceiptText, RotateCcw, Wallet } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { ErrorPanel } from "@/components/shared/error-panel"
import { DashboardStatsSkeleton, TableRowsSkeleton } from "@/components/shared/page-skeletons"
import { StatusBadge } from "@/components/shared/status-badge"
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
import type { PaymentRecord } from "@/lib/types"

type TransactionsPayload = {
  items: PaymentRecord[]
  summary: {
    totalPaid: number
    totalRefunded: number
    paidCount: number
    refundedCount: number
  }
}

export default function AdminTransactionsPage() {
  const [data, setData] = useState<TransactionsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<TransactionsPayload>("/api/payments/admin/all?limit=50", {
        token,
      })
      setData(res)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load transactions.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const res = await apiRequest<TransactionsPayload>("/api/payments/admin/all?limit=50", { token })
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load transactions.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => { active = false }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor every verified Stripe payment, refund, and platform revenue total.
        </p>
      </div>

      {error ? <ErrorPanel message={error} onRetry={() => void load()} /> : null}
      {loading ? (
        <>
          <DashboardStatsSkeleton count={3} />
          <TableRowsSkeleton rows={6} cols={6} />
        </>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Paid Revenue"
              value={formatBDT(data.summary.totalPaid)}
              hint={`${data.summary.paidCount} paid transaction(s)`}
              icon={Wallet}
            />
            <StatCard
              label="Refunded Volume"
              value={formatBDT(data.summary.totalRefunded)}
              hint={`${data.summary.refundedCount} refund(s)`}
              icon={RotateCcw}
            />
            <StatCard
              label="Recorded Transactions"
              value={data.items.length}
              hint="Stripe gateway logs"
              icon={ReceiptText}
            />
          </div>

          <div className="overflow-hidden rounded-2xl bg-card shadow-ambient">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-mono text-xs">{p.transactionId}</TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">
                        {formatShortId(p.orderId)}
                      </TableCell>
                      <TableCell className="text-sm">{p.buyer?.name || "—"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.seller?.businessName || p.seller?.name || "—"}
                      </TableCell>
                      <TableCell className="uppercase text-xs font-medium">{p.method}</TableCell>
                      <TableCell className="font-semibold tabular-nums">
                        {formatBDT(p.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={p.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                        {formatDate(p.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
