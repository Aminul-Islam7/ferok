"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import type { HeaderUser } from "@/lib/roles"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"
import { MobileNavSheet } from "./mobile-nav-sheet"
import { SearchDialog } from "./search-dialog"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const NAV_LINKS = [
  { href: "/listings", label: "Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

const MOBILE_NAV_LINKS = [{ href: "/", label: "Home" }, ...NAV_LINKS]

type SiteHeaderProps = {
  initialUser: HeaderUser | null
  categories?: Category[]
}

export function SiteHeader({ initialUser, categories = [] }: SiteHeaderProps) {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [scrolled, setScrolled] = useState(false)
  const { data: sessionData, isPending } = authClient.useSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const floating = isHome && !scrolled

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

  return (
    <header
      className={cn(
        "z-40 w-full transition-all duration-200",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        floating
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border-subtle bg-background/92 backdrop-blur-md",
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-3 md:grid md:h-[74px] md:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <div className="shrink-0 md:justify-self-start">
          <BrandWordmark />
        </div>

        {/* Center Minimal Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex md:justify-self-center">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-primary/12 text-primary"
                    : floating
                      ? "text-foreground/85 hover:bg-foreground/10 hover:text-foreground"
                      : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Utilities & Auth */}
        <div className="flex shrink-0 items-center gap-1 md:justify-self-end">
          <SearchDialog categories={categories} variant="icon" />
          <ThemeToggle />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-1 pl-0.5 sm:flex">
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
          <MobileNavSheet links={MOBILE_NAV_LINKS} user={user} />
        </div>
      </div>
    </header>
  )
}
