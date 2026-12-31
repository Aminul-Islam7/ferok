"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, UploadCloud, X } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError, uploadImageToServer } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { isAllowedImageUrl } from "@/lib/format"
import { listingFormSchema, type ListingFormValues } from "@/lib/schemas/marketplace"
import type { Category, Listing } from "@/lib/types"

type ListingFormProps = {
  initialListing?: Listing
}

export function ListingForm({ initialListing }: ListingFormProps) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      title: initialListing?.title || "",
      description: initialListing?.description || "",
      price: initialListing?.price ?? 0,
      categoryId: initialListing?.categoryId || "",
      condition: initialListing?.condition || "like-new",
      location: initialListing?.location || "",
      images: initialListing?.images || [],
    },
  })

  useEffect(() => {
    void apiRequest<Category[]>("/api/categories")
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  const images = form.watch("images")

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    setUploading(true)
    setErrorMsg("")
    try {
      const uploaded: string[] = []
      for (const file of Array.from(fileList).slice(0, Math.max(0, 8 - images.length))) {
        const url = await uploadImageToServer(file)
        uploaded.push(url)
      }
      if (uploaded.length) {
        form.setValue("images", [...images, ...uploaded], { shouldValidate: true })
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Image upload failed.")
    } finally {
      setUploading(false)
    }
  }

  function removeImage(index: number) {
    form.setValue(
      "images",
      images.filter((_, i) => i !== index),
      { shouldValidate: true },
    )
  }

  async function onSubmit(values: ListingFormValues) {
    setErrorMsg("")
    try {
      const token = await getClientJwtToken()
      if (initialListing) {
        await apiRequest(`/api/listings/${initialListing._id}`, {
          method: "PATCH",
          token,
          body: values,
        })
        toast.success("Listing updated")
      } else {
        await apiRequest("/api/listings", {
          method: "POST",
          token,
          body: values,
        })
        toast.success("Listing submitted for admin approval")
      }
      router.push("/dashboard/seller/listings")
      router.refresh()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not save listing.")
    }
  }

  return (
    <div className="max-w-3xl rounded-3xl bg-card p-6 shadow-ambient sm:p-8">
      {errorMsg ? (
        <div role="alert" className="mb-5 rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg">
          {errorMsg}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-title">Title</FieldLabel>
                <Input
                  {...field}
                  id="listing-title"
                  placeholder="e.g. MacBook Air M2 256GB — Midnight"
                  className="h-11 rounded-xl"
                />
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="categoryId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="listing-cat">Category</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="listing-cat" className="h-11 w-full rounded-xl">
                      <SelectValue placeholder="Choose category">
                        {categories.find((c) => c._id === field.value)?.name || "Choose category"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categories.map((cat) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="condition"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="listing-condition">Condition</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="listing-condition" className="h-11 w-full rounded-xl">
                      <SelectValue>
                        {field.value === "new"
                          ? "Brand new"
                          : field.value === "like-new"
                            ? "Like new"
                            : field.value === "refurbished"
                              ? "Refurbished"
                              : "Used"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="new">Brand new</SelectItem>
                        <SelectItem value="like-new">Like new</SelectItem>
                        <SelectItem value="used">Used</SelectItem>
                        <SelectItem value="refurbished">Refurbished</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="price"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="listing-price">Price (BDT ৳)</FieldLabel>
                  <Input
                    {...field}
                    value={field.value === 0 ? "" : field.value}
                    onChange={(e) =>
                      field.onChange(e.target.value === "" ? 0 : Number(e.target.value))
                    }
                    id="listing-price"
                    type="number"
                    min={1}
                    placeholder="25000"
                    className="h-11 rounded-xl tabular-nums"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="location"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="listing-location">Location</FieldLabel>
                  <Input
                    {...field}
                    id="listing-location"
                    placeholder="Dhanmondi, Dhaka"
                    className="h-11 rounded-xl"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </div>

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-desc">Description</FieldLabel>
                <Textarea
                  {...field}
                  id="listing-desc"
                  rows={5}
                  placeholder="Include specs, usage duration, cosmetic state, and included accessories..."
                  className="rounded-xl"
                />
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <Controller
            name="images"
            control={form.control}
            render={({ fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="listing-images">Product Images</FieldLabel>
                <div className="flex flex-col gap-3">
                  <label
                    htmlFor="listing-images"
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface-subtle/60 px-4 py-7 text-center transition-colors hover:border-primary/50"
                  >
                    {uploading ? (
                      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="size-6 text-primary" aria-hidden="true" />
                    )}
                    <span className="text-sm font-medium">
                      {uploading ? "Uploading images..." : "Click to upload photos (up to 8)"}
                    </span>
                    <span className="text-xs text-muted-foreground">JPG, PNG, or WebP · Max 5 MB each</span>
                  </label>
                  <input
                    id="listing-images"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => void handleFiles(e.target.files)}
                  />

                  {images.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {images.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-subtle"
                        >
                          {isAllowedImageUrl(url) ? (
                            <Image src={url} alt="" fill sizes="140px" className="object-cover" />
                          ) : null}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            aria-label="Remove image"
                            className="absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center rounded-full bg-stonepine-950/75 text-white hover:bg-destructive"
                          >
                            <X className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
                <FieldDescription>
                  {initialListing
                    ? "Changes to rejected listings return to pending for re-approval."
                    : "New listings enter pending status until reviewed by an admin."}
                </FieldDescription>
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </Field>
            )}
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              type="submit"
              size="lg"
              disabled={form.formState.isSubmitting || uploading}
              className="rounded-full px-7"
            >
              {form.formState.isSubmitting
                ? "Saving..."
                : initialListing
                  ? "Save Changes"
                  : "Submit Listing"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-full px-6"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  )
}
