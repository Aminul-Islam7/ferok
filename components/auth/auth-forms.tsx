"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, Loader2, ShoppingBag, Store, UploadCloud } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { uploadImageToServer } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { safeInternalCallback } from "@/lib/format"
import {
  loginSchema,
  registerSchema,
  type LoginValues,
  type RegisterValues,
} from "@/lib/schemas/auth"
import { getDashboardPathForRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

function GoogleMonochromeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.805 10.023H12v3.955h5.617c-.242 1.29-.97 2.382-2.065 3.116v2.587h3.34c1.954-1.8 3.081-4.45 3.081-7.59 0-.695-.062-1.368-.168-2.068Z" />
      <path d="M12 22c2.76 0 5.075-.915 6.766-2.478l-3.34-2.587c-.915.615-2.085.978-3.426.978-2.634 0-4.864-1.78-5.66-4.172H2.89v2.671A10 10 0 0 0 12 22Z" />
      <path d="M6.34 13.741A5.996 5.996 0 0 1 6.027 12c0-.603.104-1.187.313-1.741V7.588H2.89A10 10 0 0 0 2 12c0 1.613.386 3.14 1.07 4.412l3.27-2.671Z" />
      <path d="M12 6.087c1.5 0 2.848.516 3.908 1.529l2.933-2.933C17.07 3.03 14.756 2 12 2a10 10 0 0 0-9.11 5.588l3.45 2.671c.796-2.392 3.026-4.172 5.66-4.172Z" />
    </svg>
  )
}

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState("")

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  })

  const callbackUrl = searchParams.get("callbackUrl")

  async function onSubmit(values: LoginValues) {
    setServerError("")
    const res = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    })

    if (res.error) {
      setServerError(res.error.message || "Invalid email or password.")
      return
    }

    const sessionCheck = await authClient.getSession()
    const user = (sessionCheck.data?.user || res.data?.user) as Record<string, unknown> | undefined
    const role = typeof user?.role === "string" ? user.role : "user"
    const destination = callbackUrl
      ? safeInternalCallback(callbackUrl)
      : getDashboardPathForRole(role)

    toast.success("Welcome back!")
    router.push(destination)
    router.refresh()
  }

  async function handleGoogleLogin() {
    setServerError("")
    const dest = callbackUrl ? safeInternalCallback(callbackUrl) : "/dashboard/user"
    await authClient.signIn.social({
      provider: "google",
      callbackURL: dest,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to manage orders, saved items, or your Ferok seller studio.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={fieldState.invalid}
                  className="h-11 rounded-xl"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </Field>
            )}
          />

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    {...field}
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={fieldState.invalid}
                    className="h-11 rounded-xl pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-1 my-auto inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </Field>
            )}
          />

          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting}
            className="mt-2 h-11 w-full rounded-full"
          >
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <div className="flex flex-col gap-3">
          <div className="relative flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogleLogin}
            className="h-11 w-full rounded-full"
          >
            <GoogleMonochromeIcon />
            Continue with Google
          </Button>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        New to Ferok?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [serverError, setServerError] = useState("")

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
      profileImage: "",
    },
  })

  const selectedRole = form.watch("role")
  const previewImage = form.watch("profileImage")

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setServerError("")
    try {
      const url = await uploadImageToServer(file)
      form.setValue("profileImage", url, { shouldValidate: true })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Photo upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(values: RegisterValues) {
    setServerError("")
    const res = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.profileImage || undefined,
      role: values.role,
      profileImage: values.profileImage || "",
    })

    if (res.error) {
      setServerError(res.error.message || "Could not create your account.")
      return
    }

    if (values.role === "seller") {
      toast.success("Seller account created. Pending admin verification.")
      router.push("/dashboard/seller")
    } else {
      toast.success("Account created! Welcome to Ferok.")
      router.push("/dashboard/user")
    }
    router.refresh()
  }

  async function handleGoogleLogin() {
    setServerError("")
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard/user",
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Join Ferok to buy trusted pre-owned goods or apply to sell.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl bg-status-rejected-bg px-4 py-3 text-sm text-status-rejected-fg"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          {/* Role selector */}
          <Controller
            name="role"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>I want to</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => field.onChange("user")}
                    aria-pressed={field.value === "user"}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-colors",
                      field.value === "user"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:bg-surface-subtle",
                    )}
                  >
                    <ShoppingBag className="size-4.5" aria-hidden="true" />
                    <span className="text-sm font-semibold">Buy</span>
                    <span className="text-[11px] text-muted-foreground">
                      Active immediately
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => field.onChange("seller")}
                    aria-pressed={field.value === "seller"}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-colors",
                      field.value === "seller"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:bg-surface-subtle",
                    )}
                  >
                    <Store className="size-4.5" aria-hidden="true" />
                    <span className="text-sm font-semibold">Sell</span>
                    <span className="text-[11px] text-muted-foreground">
                      Requires approval
                    </span>
                  </button>
                </div>
                {selectedRole === "seller" ? (
                  <FieldDescription>
                    You can log in right away and submit verification details before listing.
                  </FieldDescription>
                ) : null}
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </Field>
            )}
          />

          {/* Profile photo upload */}
          <Field>
            <FieldLabel htmlFor="register-avatar">Profile photo (optional)</FieldLabel>
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarImage src={previewImage || undefined} alt="Preview" />
                <AvatarFallback className="bg-surface-subtle text-xs text-muted-foreground">
                  IMG
                </AvatarFallback>
              </Avatar>
              <label
                htmlFor="register-avatar"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-surface-subtle"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UploadCloud className="size-4" aria-hidden="true" />
                )}
                <span>{uploading ? "Uploading..." : "Upload photo"}</span>
              </label>
              <input
                id="register-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
              />
            </div>
          </Field>

          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="register-name">Full name</FieldLabel>
                <Input
                  {...field}
                  id="register-name"
                  autoComplete="name"
                  placeholder="Your full name"
                  aria-invalid={fieldState.invalid}
                  className="h-11 rounded-xl"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </Field>
            )}
          />

          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="register-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={fieldState.invalid}
                  className="h-11 rounded-xl"
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </Field>
            )}
          />

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="register-password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    {...field}
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Min 6 chars, upper & lowercase"
                    aria-invalid={fieldState.invalid}
                    className="h-11 rounded-xl pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-1 my-auto inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    At least 6 characters with 1 uppercase and 1 lowercase letter.
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting || uploading}
            className="mt-1 h-11 w-full rounded-full"
          >
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" aria-hidden="true" />
                Creating account...
              </>
            ) : selectedRole === "seller" ? (
              "Register as Seller"
            ) : (
              "Create Buyer Account"
            )}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <div className="flex flex-col gap-3">
          <div className="relative flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogleLogin}
            className="h-11 w-full rounded-full"
          >
            <GoogleMonochromeIcon />
            Continue with Google
          </Button>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
