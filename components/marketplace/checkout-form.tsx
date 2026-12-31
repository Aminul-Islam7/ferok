"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, CreditCard, Loader2, MapPin, ShieldCheck } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, formatCondition, isAllowedImageUrl } from "@/lib/format"
import { checkoutSchema, type CheckoutValues } from "@/lib/schemas/marketplace"
import type { Listing } from "@/lib/types"

type CheckoutFormProps = {
  listing: Listing
  initialAddress?: string
}

export function CheckoutForm({ listing, initialAddress = "" }: CheckoutFormProps) {
  const [errorMsg, setErrorMsg] = useState("")
  const [redirecting, setRedirecting] = useState(false)

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { shippingAddress: initialAddress },
  })

  const cover = listing.images?.[0] || ""

  async function onSubmit(values: CheckoutValues) {
    setErrorMsg("")
    setRedirecting(true)
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<{ url: string; orderId: string }>("/api/payments/checkout", {
        method: "POST",
        token,
        body: {
          listingId: listing._id,
          shippingAddress: values.shippingAddress,
        },
      })
      if (!res.url) {
        throw new Error("Stripe checkout URL was not returned.")
      }
      toast.success("Redirecting to secure Stripe Checkout...")
      window.location.assign(res.url)
    } catch (err) {
      setRedirecting(false)
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Could not start payment right now. Please try again.",
      )
    }
  }

  return (
    <div className="container max-w-5xl py-8 md:py-12">
      <Button
        variant="ghost"
        size="sm"
        className="mb-6 rounded-full"
        render={<Link href={`/listings/${listing._id}`} />}
        nativeButton={false}
      >
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        Back to listing
      </Button>

      <h1 className="font-display text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Confirm your delivery details. Payment runs securely via Stripe Checkout using the
        verified price from MongoDB.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-3xl bg-card p-6 shadow-ambient lg:col-span-7">
          <h2 className="font-display text-xl font-semibold">Shipping Address</h2>

          {errorMsg ? (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5" noValidate>
            <FieldGroup>
              <Controller
                name="shippingAddress"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="checkout-address">Full delivery address</FieldLabel>
                    <Textarea
                      {...field}
                      id="checkout-address"
                      rows={4}
                      autoComplete="street-address"
                      placeholder="House/Flat, Road, Area, City, Phone note"
                      aria-invalid={fieldState.invalid}
                      className="rounded-xl"
                    />
                    <FieldDescription>
                      Shared with the seller only after your payment is confirmed.
                    </FieldDescription>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <div className="flex items-start gap-2.5 rounded-xl bg-surface-subtle p-3.5 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Prices are fetched strictly from the Ferok database on the server and cannot
                  be altered during checkout.
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={redirecting || form.formState.isSubmitting}
                className="h-12 w-full rounded-full text-base"
              >
                {redirecting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                    Preparing Stripe Checkout...
                  </>
                ) : (
                  <>
                    <CreditCard data-icon="inline-start" aria-hidden="true" />
                    Pay {formatBDT(listing.price)} with Stripe
                  </>
                )}
              </Button>
            </FieldGroup>
          </form>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-ambient">
            <h2 className="font-display text-lg font-semibold">Order Summary</h2>
            <div className="flex gap-3.5">
              <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-surface-subtle">
                {isAllowedImageUrl(cover) ? (
                  <Image src={cover} alt={listing.title} fill sizes="96px" className="object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold">{listing.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={listing.condition}
                    label={formatCondition(listing.condition)}
                  />
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {listing.location}
                </p>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Item price</span>
                <span className="tabular-nums">{formatBDT(listing.price)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
                <span>Payment method</span>
                <span>Stripe</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                <span className="font-semibold">Total due</span>
                <span className="font-display text-2xl font-bold text-primary tabular-nums">
                  {formatBDT(listing.price)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
