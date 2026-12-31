import { Suspense } from "react"
import { LoginForm } from "@/components/auth/auth-forms"

export const dynamic = "force-dynamic"

export default function LoginPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  )
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface-subtle" />}>
      <LoginForm googleEnabled={googleEnabled} />
    </Suspense>
  )
}
