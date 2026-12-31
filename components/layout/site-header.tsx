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

  const islandClass = cn(
    "transition-all duration-200",
    floating
      ? "rounded-full border border-border/60 bg-card/85 shadow-ambient backdrop-blur-md"
      : "rounded-full border border-transparent bg-transparent shadow-none",
  )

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
      <div className="container flex h-16 items-center justify-between gap-3 md:h-[74px]">
        {/* Brand Island */}
        <div className={cn("shrink-0 px-3 py-1.5", floating ? islandClass : "px-0")}>
          <BrandWordmark />
        </div>

        {/* Center Minimal Nav Island */}
        <nav
          aria-label="Primary navigation"
          className={cn(
            "hidden items-center gap-1 p-1 md:flex",
            islandClass,
          )}
        >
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
                    : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Utilities & Auth Island */}
        <div className={cn("flex shrink-0 items-center gap-1 p-1", islandClass)}>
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
