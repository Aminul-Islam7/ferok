"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, UploadCloud } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest, ApiError, uploadImageToServer } from "@/lib/api"
import { getClientJwtToken } from "@/lib/auth-client"
import { getInitials } from "@/lib/format"
import { profileFormSchema, type ProfileFormValues } from "@/lib/schemas/marketplace"
import type { UserProfile } from "@/lib/types"

export function ProfileForm({ showBusinessFields = false }: { showBusinessFields?: boolean }) {
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      profileImage: "",
      phone: "",
      address: "",
      businessName: "",
      businessDescription: "",
    },
  })

  useEffect(() => {
    async function load() {
      try {
        const token = await getClientJwtToken()
        const me = await apiRequest<UserProfile>("/api/users/me", { token })
        form.reset({
          name: me.name || "",
          profileImage: me.profileImage || "",
          phone: me.phone || "",
          address: me.address || "",
          businessName: me.businessName || "",
          businessDescription: me.businessDescription || "",
        })
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : "Could not load profile.")
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [form])

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImageToServer(file)
      form.setValue("profileImage", url, { shouldValidate: true })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(values: ProfileFormValues) {
    setErrorMsg("")
    try {
      const token = await getClientJwtToken()
      await apiRequest<UserProfile>("/api/users/me", {
        method: "PATCH",
        token,
        body: values,
      })
      toast.success("Profile updated")
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not save profile.")
    }
  }

  const avatarUrl = form.watch("profileImage")
  const nameVal = form.watch("name")

  if (loading) return <div className="h-72 animate-pulse rounded-3xl bg-surface-subtle" />

  return (
    <div className="max-w-2xl rounded-3xl bg-card p-6 shadow-ambient sm:p-8">
      {errorMsg ? (
        <div role="alert" className="mb-5 rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg">
          {errorMsg}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="profile-photo">Profile Photo</FieldLabel>
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarImage src={avatarUrl || undefined} alt={nameVal || "Avatar"} />
                <AvatarFallback className="bg-primary/10 text-base font-semibold text-primary">
                  {getInitials(nameVal)}
                </AvatarFallback>
              </Avatar>
              <label
                htmlFor="profile-photo"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-subtle px-4 text-sm font-medium hover:bg-muted"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UploadCloud className="size-4" aria-hidden="true" />
                )}
                <span>{uploading ? "Uploading..." : "Change photo"}</span>
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
              />
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                  <Input {...field} id="profile-name" className="h-11 rounded-xl" />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
            <Controller
              name="phone"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="profile-phone">Phone number</FieldLabel>
                  <Input {...field} id="profile-phone" placeholder="+880 17..." className="h-11 rounded-xl tabular-nums" />
                </Field>
              )}
            />
          </div>

          <Controller
            name="address"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="profile-address">Default shipping address</FieldLabel>
                <Textarea {...field} id="profile-address" rows={3} className="rounded-xl" />
              </Field>
            )}
          />

          {showBusinessFields ? (
            <>
              <Controller
                name="businessName"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="profile-biz-name">Business / Store name</FieldLabel>
                    <Input {...field} id="profile-biz-name" className="h-11 rounded-xl" />
                  </Field>
                )}
              />
              <Controller
                name="businessDescription"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="profile-biz-desc">Store description</FieldLabel>
                    <Textarea {...field} id="profile-biz-desc" rows={3} className="rounded-xl" />
                  </Field>
                )}
              />
            </>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting || uploading}
            className="rounded-full px-7"
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}
