import { FerokAssistant } from "@/components/ai/ferok-assistant"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { apiRequest } from "@/lib/api"
import { getServerSession, toHeaderUser } from "@/lib/session"
import type { Category } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [session, catsRes] = await Promise.all([
    getServerSession(),
    apiRequest<Category[]>("/api/categories").catch(() => [] as Category[]),
  ])
  const user = toHeaderUser(session)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader initialUser={user} categories={catsRes} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FerokAssistant />
    </div>
  )
}
