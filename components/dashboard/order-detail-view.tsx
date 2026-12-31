"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileDown,
  Loader2,
  MapPin,
  Package,
  Star,
  Truck,
} from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { ErrorPanel } from "@/components/shared/error-panel"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatDate, formatShortId, isAllowedImageUrl } from "@/lib/format"
import { downloadOrderReceiptPdf } from "@/lib/receipt"
import { reviewFormSchema, type ReviewFormValues } from "@/lib/schemas/marketplace"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "confirmed", label: "Paid & Confirmed", icon: CreditCard },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
]

export function OrderDetailView({ orderId, backHref }: { orderId: string; backHref: string }) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: 5, comment: "" },
  })

  const loadOrder = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<Order>(`/api/orders/${orderId}`, { token })
      setOrder(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load order details.")
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<Order>(`/api/orders/${orderId}`, { token })
        if (active) setOrder(data)
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : "Could not load order details.")
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [orderId])

  async function markDelivered() {
    setBusy(true)
    try {
      const token = await getClientJwtToken()
      const updated = await apiRequest<Order>(`/api/orders/${orderId}/deliver`, {
        method: "PATCH",
        token,
      })
      setOrder(updated)
      toast.success("Order marked as delivered")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update order")
    } finally {
      setBusy(false)
    }
  }

  async function submitReview(values: ReviewFormValues) {
    try {
      const token = await getClientJwtToken()
      await apiRequest("/api/reviews", {
        method: "POST",
        token,
        body: {
          orderId,
          rating: values.rating,
          comment: values.comment,
        },
      })
      toast.success("Review submitted — thank you!")
      setReviewOpen(false)
      form.reset()
      await loadOrder()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not submit review")
    }
  }

  if (loading) return <div className="h-80 animate-pulse rounded-3xl bg-surface-subtle" />
  if (error || !order) {
    return (
      <ErrorPanel
        message={error || "Order not found."}
        onRetry={() => void loadOrder()}
      />
    )
  }

  const currentStepIdx = TIMELINE_STEPS.findIndex((s) => s.key === order.status)
  const img = order.listing?.image || ""

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full"
          render={<Link href={backHref} />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Back to Orders
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus === "paid" ? (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => downloadOrderReceiptPdf(order)}
            >
              <FileDown data-icon="inline-start" aria-hidden="true" />
              Download Receipt
            </Button>
          ) : null}

          {order.paymentStatus === "paid" && order.status === "shipped" ? (
            <Button
              size="sm"
              disabled={busy}
              onClick={() => void markDelivered()}
              className="rounded-full"
            >
              <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
              {busy ? "Updating..." : "Mark as Delivered"}
            </Button>
          ) : null}

          {order.status === "delivered" && !order.hasReview ? (
            <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
              <DialogTrigger
                render={
                  <Button size="sm" className="rounded-full">
                    <Star data-icon="inline-start" aria-hidden="true" />
                    Leave a Review
                  </Button>
                }
              />
              <DialogContent className="overflow-hidden sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">Rate Your Purchase</DialogTitle>
                  <DialogDescription>
                    Share honest feedback about {order.listing?.title}.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(submitReview)} noValidate>
                  <FieldGroup>
                    <Controller
                      name="rating"
                      control={form.control}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel>Rating</FieldLabel>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => field.onChange(star)}
                                aria-label={`Rate ${star} stars`}
                                className="rounded-md p-1 text-amber-500 transition-transform hover:scale-110"
                              >
                                <Star
                                  className={cn(
                                    "size-7",
                                    star <= Number(field.value) ? "fill-current" : "opacity-30",
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                            ))}
                          </div>
                        </Field>
                      )}
                    />
                    <Controller
                      name="comment"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="review-comment">Comment</FieldLabel>
                          <Textarea
                            {...field}
                            id="review-comment"
                            rows={4}
                            placeholder="Was the item as described? How was delivery?"
                            className="rounded-xl"
                          />
                          {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                        </Field>
                      )}
                    />
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                      className="rounded-full"
                    >
                      {form.formState.isSubmitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Review"
                      )}
                    </Button>
                  </FieldGroup>
                </form>
              </DialogContent>
            </Dialog>
          ) : null}
        </div>
      </div>

      {/* Header */}
      <div className="rounded-3xl bg-card p-6 shadow-ambient">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              ORDER {formatShortId(order._id)} · {formatDate(order.createdAt)}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold">
              {order.listing?.title || "Order Details"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.paymentStatus} />
            <StatusBadge status={order.status} />
          </div>
        </div>

        {/* Status Timeline */}
        {!["cancelled", "refunded"].includes(order.status) ? (
          <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TIMELINE_STEPS.map((step, idx) => {
              const Icon = step.icon
              const reached = currentStepIdx >= idx
              return (
                <li
                  key={step.key}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl p-3 text-xs font-medium",
                    reached
                      ? "bg-primary/10 text-primary"
                      : "bg-surface-subtle text-muted-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{step.label}</span>
                </li>
              )
            })}
          </ol>
        ) : null}
      </div>

      {/* Grid Info */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex gap-4 rounded-2xl bg-card p-5 shadow-ambient">
          <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-surface-subtle">
            {isAllowedImageUrl(img) ? (
              <Image src={img} alt={order.listing?.title || ""} fill sizes="112px" className="object-cover" />
            ) : null}
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <h2 className="font-display text-base font-semibold">{order.listing?.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Seller: {order.seller?.businessName || order.seller?.name || "—"}
              </p>
            </div>
            <p className="font-display text-xl font-bold text-primary tabular-nums">
              {formatBDT(order.amount)}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-ambient text-sm">
          <h2 className="font-display text-base font-semibold">Shipping &amp; Payment</h2>
          <p className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{order.shippingAddress}</span>
          </p>
          <div className="flex justify-between border-t border-border-subtle pt-3 text-xs">
            <span className="text-muted-foreground">Transaction ID</span>
            <span className="font-mono">{order.payment?.transactionId || "—"}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
