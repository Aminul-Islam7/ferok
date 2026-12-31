"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Heart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  Package,
  PlusCircle,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  UserRound,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { getInitials } from "@/lib/format"
import type { HeaderUser } from "@/lib/roles"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

type NavItem = {
  href: string
  label: string
  iconKey: string
  exact?: boolean
}

const ICONS = {
  dashboard: LayoutDashboard,
  orders: ShoppingBag,
  wishlist: Heart,
  reviews: Star,
  seller: Store,
  profile: UserRound,
  listings: ListChecks,
  create: PlusCircle,
  sales: Package,
  users: Users,
  sellers: BadgeCheck,
  categories: Tags,
  transactions: ReceiptText,
  analytics: BarChart3,
  shield: ShieldCheck,
  messages: MessageSquare,
} as const

export function getNavItemsForDashboard(
  section: "user" | "seller" | "admin",
): NavItem[] {
  if (section === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview", iconKey: "dashboard", exact: true },
      { href: "/dashboard/admin/users", label: "Users", iconKey: "users" },
      { href: "/dashboard/admin/sellers", label: "Sellers", iconKey: "sellers" },
      { href: "/dashboard/admin/listings", label: "Listings", iconKey: "listings" },
      { href: "/dashboard/admin/categories", label: "Categories", iconKey: "categories" },
      { href: "/dashboard/admin/orders", label: "Orders", iconKey: "orders" },
      { href: "/dashboard/admin/transactions", label: "Transactions", iconKey: "transactions" },
      { href: "/dashboard/admin/reviews", label: "Reviews", iconKey: "reviews" },
    ]
  }
  if (section === "seller") {
    return [
      { href: "/dashboard/seller", label: "Overview", iconKey: "dashboard", exact: true },
      { href: "/dashboard/seller/listings", label: "My Listings", iconKey: "listings" },
      { href: "/dashboard/seller/listings/create", label: "Create Listing", iconKey: "create" },
      { href: "/dashboard/seller/sales", label: "My Sales", iconKey: "sales" },
      { href: "/dashboard/seller/purchases", label: "My Purchases", iconKey: "orders" },
      { href: "/dashboard/seller/messages", label: "Messages", iconKey: "messages" },
      { href: "/dashboard/seller/profile", label: "Profile", iconKey: "profile" },
    ]
  }
  return [
    { href: "/dashboard/user", label: "Overview", iconKey: "dashboard", exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", iconKey: "orders" },
    { href: "/dashboard/user/wishlist", label: "Wishlist", iconKey: "wishlist" },
    { href: "/dashboard/user/reviews", label: "My Reviews", iconKey: "reviews" },
    { href: "/dashboard/user/messages", label: "Messages", iconKey: "messages" },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", iconKey: "seller" },
    { href: "/dashboard/user/profile", label: "Profile", iconKey: "profile" },
  ]
}

const SECTION_LABEL: Record<"user" | "seller" | "admin", string> = {
  user: "Buyer Workspace",
  seller: "Seller Studio",
  admin: "Admin Console",
}

type DashboardShellProps = {
  section: "user" | "seller" | "admin"
  user: HeaderUser
  children: React.ReactNode
}

export function DashboardShell({ section, user, children }: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const navItems = getNavItemsForDashboard(section)
  const mobileQuickItems = navItems.slice(0, 5)

  async function handleLogout() {
    await authClient.signOut()
    toast.success("Signed out")
    router.push("/")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sticky Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border-subtle bg-sidebar p-4 lg:flex">
        <div className="px-2 pb-4 pt-1">
          <BrandWordmark />
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {SECTION_LABEL[section]}
          </p>
        </div>

        <nav aria-label="Dashboard navigation" className="flex flex-1 flex-col gap-1 overflow-y-auto py-2">
          {navItems.map((item) => {
            const Icon = ICONS[item.iconKey as keyof typeof ICONS] || LayoutDashboard
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-card text-primary shadow-ambient dark:bg-foreground/10"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-border-subtle pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start rounded-xl"
            render={<Link href="/listings" />}
            nativeButton={false}
          >
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to Marketplace
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="w-full justify-start rounded-xl"
            onClick={handleLogout}
          >
            <LogOut data-icon="inline-start" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-background/90 px-4 backdrop-blur-md lg:justify-end lg:px-8">
          <div className="lg:hidden">
            <BrandWordmark />
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <div className="flex items-center gap-2.5 rounded-full bg-surface-subtle py-1 pl-1 pr-3">
              <Avatar className="size-8">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight">{user.name}</p>
                <p className="text-[11px] capitalize text-muted-foreground">
                  {user.role}
                  {user.role === "seller" && user.sellerStatus
                    ? ` · ${user.sellerStatus}`
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Quick Nav */}
      <nav
        aria-label="Mobile dashboard quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t border-border-subtle bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        {mobileQuickItems.map((item) => {
          const Icon = ICONS[item.iconKey as keyof typeof ICONS] || LayoutDashboard
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="max-w-full truncate">
                {item.label.replace("My ", "").replace("Create ", "")}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
