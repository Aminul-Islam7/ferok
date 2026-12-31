"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Clock, Loader2, ShieldAlert, UploadCloud } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError, uploadImageToServer } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { sellerApplicationSchema, type SellerApplicationValues } from "@/lib/schemas/marketplace"
import type { SellerApplication } from "@/lib/types"

type BecomeSellerPanelProps = {
  role: string
  sellerStatus: string | null
  redirectOnApproved?: boolean
}

export function BecomeSellerPanel({
  role,
  sellerStatus,
  redirectOnApproved = true,
}: BecomeSellerPanelProps) {
  const router = useRouter()
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const form = useForm<SellerApplicationValues>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: { businessName: "", businessDescription: "", nidOrDocument: "" },
  })

  const loadApplications = useCallback(async () => {
    setLoading(true)
    try {
      const token = await getClientJwtToken()
      const data = await apiRequest<SellerApplication[]>("/api/seller-applications/me", { token })
      setApplications(data)
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not load application status.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (role === "seller" && sellerStatus === "approved" && redirectOnApproved) {
      router.replace("/dashboard/seller")
      return
    }
    void loadApplications()
  }, [role, sellerStatus, redirectOnApproved, router, loadApplications])

  async function handleDocUpload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setErrorMsg("")
    try {
      const url = await uploadImageToServer(file)
      form.setValue("nidOrDocument", url, { shouldValidate: true })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Document upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(values: SellerApplicationValues) {
    setErrorMsg("")
    try {
      const token = await getClientJwtToken()
      await apiRequest<SellerApplication>("/api/seller-applications", {
        method: "POST",
        token,
        body: values,
      })
      toast.success("Seller application submitted for admin review")
      form.reset()
      await loadApplications()
      router.refresh()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not submit application.")
    }
  }

  const latest = applications[0]
  const nidUrl = form.watch("nidOrDocument")

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-surface-subtle" />
  }

  if (latest?.status === "pending" || (sellerStatus === "pending" && latest)) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-card p-8 shadow-ambient">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-status-pending-bg text-status-pending-fg">
          <Clock className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-2xl font-bold">Application Under Review</h2>
          <StatusBadge status="pending" />
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          Your verification request for <strong>{latest?.businessName}</strong> was submitted
          on {formatDate(latest?.createdAt)}. Once our admin team approves it, your Seller
          Studio unlocks automatically.
        </p>
      </div>
    )
  }

  if (latest?.status === "approved" || (role === "seller" && sellerStatus === "approved")) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-card p-8 shadow-ambient">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-status-approved-bg text-status-approved-fg">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h2 className="font-display text-2xl font-bold">Seller Account Approved</h2>
        <p className="text-sm text-muted-foreground">
          Your store is verified. Start publishing listings and tracking incoming sales.
        </p>
        <Button className="rounded-full px-6" onClick={() => router.push("/dashboard/seller")}>
          Open Seller Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-ambient sm:p-8">
      {latest?.status === "rejected" ? (
        <div className="flex items-start gap-3 rounded-2xl bg-status-rejected-bg p-4 text-sm text-status-rejected-fg">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Previous application rejected</p>
            <p className="mt-0.5 opacity-90">
              {latest.note ||
                "Please double-check your business details and upload a clear NID image to re-apply."}
            </p>
          </div>
        </div>
      ) : null}

      <div>
        <h2 className="font-display text-2xl font-bold">Apply to Become a Verified Seller</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submit your store info and a clear NID/document image. Admin approval is required
          before posting listings.
        </p>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg"
        >
          {errorMsg}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Controller
            name="businessName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="seller-business">Business / Store name</FieldLabel>
                <Input
                  {...field}
                  id="seller-business"
                  placeholder="e.g. Dhaka Camera Exchange"
                  className="h-11 rounded-xl"
                />
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <Controller
            name="businessDescription"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="seller-desc">What will you sell?</FieldLabel>
                <Textarea
                  {...field}
                  id="seller-desc"
                  rows={4}
                  placeholder="Share the types of pre-owned items, condition standards, and pickup area..."
                  className="rounded-xl"
                />
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <Controller
            name="nidOrDocument"
            control={form.control}
            render={({ fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="seller-nid">NID / Verification document</FieldLabel>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="seller-nid"
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-subtle px-5 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="size-4" aria-hidden="true" />
                    )}
                    <span>{uploading ? "Uploading..." : nidUrl ? "Replace document" : "Upload document"}</span>
                  </label>
                  <input
                    id="seller-nid"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => void handleDocUpload(e.target.files?.[0])}
                  />
                  {nidUrl ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Document uploaded
                    </span>
                  ) : null}
                </div>
                <FieldDescription>
                  JPG, PNG, or WebP up to 5 MB. Visible strictly to Ferok admins.
                </FieldDescription>
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting || uploading}
            className="h-11 rounded-full px-7"
          >
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                Submitting...
              </>
            ) : (
              "Submit Seller Application"
            )}
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}
