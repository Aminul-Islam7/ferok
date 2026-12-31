import { RegisterForm } from "@/components/auth/auth-forms"

export const dynamic = "force-dynamic"

export default function RegisterPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  )
  return <RegisterForm googleEnabled={googleEnabled} />
}
