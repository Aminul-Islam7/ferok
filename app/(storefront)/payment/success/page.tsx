"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, FileDown, Loader2, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatShortId } from "@/lib/format"
import { downloadOrderReceiptPdf } from "@/lib/receipt"
import type { Order } from "@/lib/types"

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const [state, setState] = useState<"loading" | "paid" | "error">(sessionId ? "loading" : "error")
  const [order, setOrder] = useState<Order | null>(null)
  const [txnId, setTxnId] = useState<string | null>(null)
  const [message, setMessage] = useState(
    sessionId ? "" : "Missing payment session reference.",
  )

  useEffect(() => {
    if (!sessionId) return

    let cancelled = false
    async function verify() {
      try {
        const token = await getClientJwtToken()
        const res = await apiRequest<{
          paid: boolean
          transactionId: string | null
          order: Order | null
        }>(`/api/payments/verify/${encodeURIComponent(sessionId!)}`, { token })

        if (cancelled) return
        if (res.paid) {
          setOrder(res.order)
          setTxnId(res.transactionId)
          setState("paid")
          toast.success("Payment verified!")
        } else {
          setState("error")
          setMessage("Your payment has not been completed yet.")
        }
      } catch (err) {
        if (cancelled) return
        setState("error")
        setMessage(
          err instanceof ApiError ? err.message : "Could not verify your payment right now.",
        )
      }
    }

    void verify()
    return () => {
      cancelled = true
    }
  }, [sessionId])

  if (state === "loading") {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden="true" />
        <h1 className="mt-5 font-display text-2xl font-bold">Verifying your payment...</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Confirming transaction status directly with Stripe. Do not close this page.
        </p>
      </div>
    )
  }

  if (state === "error") {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-status-rejected-bg text-status-rejected-fg">
          <XCircle className="size-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold">Verification incomplete</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button className="rounded-full px-6" render={<Link href="/dashboard/user/orders" />} nativeButton={false}>
            View My Orders
          </Button>
          <Button variant="outline" className="rounded-full px-6" render={<Link href="/listings" />} nativeButton={false}>
            Browse Listings
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-status-approved-bg text-status-approved-fg">
        <CheckCircle2 className="size-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-3xl font-bold">Payment Confirmed</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your order has been verified and sent to the seller for shipping.
      </p>

      {order ? (
        <div className="mt-6 w-full max-w-md rounded-2xl bg-card p-6 text-left shadow-ambient">
          <dl className="flex flex-col gap-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Order</dt>
              <dd className="font-mono font-semibold tabular-nums">{formatShortId(order._id)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Transaction</dt>
              <dd className="truncate font-mono text-xs">{txnId || order.payment?.transactionId}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Item</dt>
              <dd className="truncate font-medium">{order.listing?.title}</dd>
            </div>
            <div className="flex justify-between gap-2 border-t border-border-subtle pt-2.5">
              <dt className="font-semibold">Total Paid</dt>
              <dd className="font-display text-lg font-bold text-primary tabular-nums">
                {formatBDT(order.amount)}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {order ? (
          <Button
            variant="outline"
            className="rounded-full px-5"
            onClick={() => downloadOrderReceiptPdf(order)}
          >
            <FileDown data-icon="inline-start" aria-hidden="true" />
            Download Receipt
          </Button>
        ) : null}
        <Button
          className="rounded-full px-6"
          render={<Link href={order ? `/dashboard/user/orders/${order._id}` : "/dashboard/user/orders"} />}
          nativeButton={false}
        >
          Track Order
        </Button>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  )
}
