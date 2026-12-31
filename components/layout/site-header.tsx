"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import type { HeaderUser } from "@/lib/roles"
import { cn } from "@/lib/utils"
import { MobileNavSheet } from "./mobile-nav-sheet"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

type SiteHeaderProps = {
  initialUser: HeaderUser | null
}

export function SiteHeader({ initialUser }: SiteHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const { data: sessionData, isPending } = authClient.useSession()

  const user: HeaderUser | null = isPending
    ? initialUser
    : sessionData?.user
      ? {
          id: sessionData.user.id,
          name: sessionData.user.name || "",
          email: sessionData.user.email || "",
          image:
            ((sessionData.user as Record<string, unknown>).profileImage as string) ||
            sessionData.user.image ||
            "",
          role:
            (sessionData.user as Record<string, unknown>).role === "admin" ||
            (sessionData.user as Record<string, unknown>).role === "seller"
              ? ((sessionData.user as Record<string, unknown>).role as "admin" | "seller")
              : "user",
          sellerStatus:
            ((sessionData.user as Record<string, unknown>).sellerStatus as HeaderUser["sellerStatus"]) ??
            null,
          isBanned: Boolean((sessionData.user as Record<string, unknown>).isBanned),
        }
      : null

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    router.push(trimmed ? `/listings?search=${encodeURIComponent(trimmed)}` : "/listings")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/90 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-3 md:h-[72px]">
        {/* Left: Brand */}
        <BrandWordmark className="shrink-0" />

        {/* Center: Search Bar (Desktop) */}
        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-sm flex-1 lg:flex xl:max-w-md"
          role="search"
        >
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search phones, laptops, furniture..."
            aria-label="Search marketplace listings"
            className="h-10 rounded-full border-border/80 bg-surface-subtle pl-10 pr-4 text-sm"
          />
        </form>

        {/* Nav Links (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Right: Utilities & Auth */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full"
                render={<Link href="/login" />}
                nativeButton={false}
              >
                Login
              </Button>
              <Button
                size="sm"
                className="rounded-full px-4"
                render={<Link href="/register" />}
                nativeButton={false}
              >
                Register
              </Button>
            </div>
          )}
          <MobileNavSheet links={NAV_LINKS} user={user} />
        </div>
      </div>
    </header>
  )
}
