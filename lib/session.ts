import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth, type AuthSession } from "./auth"
import { ensureMongoConnected } from "./db"
import { getDashboardPathForRole, type HeaderUser } from "./roles"

export { getDashboardPathForRole, type HeaderUser }

export async function getServerSession(): Promise<AuthSession | null> {
  await ensureMongoConnected()
  return auth.api.getSession({ headers: await headers() })
}

export async function getServerJwtToken(): Promise<string | null> {
  try {
    await ensureMongoConnected()
    const res = await auth.api.getToken({ headers: await headers() })
    return res?.token ?? null
  } catch {
    return null
  }
}

export async function requireSession(callbackUrl = "/dashboard"): Promise<AuthSession> {
  const session = await getServerSession()
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }
  return session
}

export function toHeaderUser(session: AuthSession | null): HeaderUser | null {
  if (!session?.user) return null
  const u = session.user as Record<string, unknown>
  const role = u.role === "admin" || u.role === "seller" ? u.role : "user"
  const rawSellerStatus = u.sellerStatus
  const sellerStatus =
    rawSellerStatus === "pending" ||
    rawSellerStatus === "approved" ||
    rawSellerStatus === "rejected"
      ? rawSellerStatus
      : null

  return {
    id: session.user.id,
    name: session.user.name || "",
    email: session.user.email || "",
    image:
      (typeof u.profileImage === "string" && u.profileImage) ||
      session.user.image ||
      "",
    role,
    sellerStatus,
    isBanned: Boolean(u.isBanned),
  }
}

