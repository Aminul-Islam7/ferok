import { FerokAssistant } from "@/components/ai/ferok-assistant"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { getServerSession, toHeaderUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession()
  const user = toHeaderUser(session)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader initialUser={user} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FerokAssistant />
    </div>
  )
}
