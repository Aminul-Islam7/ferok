"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import { getInitials } from "@/lib/format"
import { getDashboardPathForRole, type HeaderUser } from "@/lib/roles"
import { cn } from "@/lib/utils"

type NavLink = { href: string; label: string }

type MobileNavSheetProps = {
  links: NavLink[]
  user: HeaderUser | null
}

export function MobileNavSheet({ links, user }: MobileNavSheetProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const pathname = usePathname()
  const router = useRouter()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    setOpen(false)
    router.push(trimmed ? `/listings?search=${encodeURIComponent(trimmed)}` : "/listings")
  }

  async function handleLogout() {
    setOpen(false)
    await authClient.signOut()
    toast.success("Signed out")
    router.push("/")
    router.refresh()
  }

  const dashboardPath = user ? getDashboardPathForRole(user.role) : "/login"

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[86vw] max-w-sm flex-col p-0">
        <SheetHeader className="border-b border-border-subtle px-5 py-4">
          <SheetTitle className="text-left">
            <BrandWordmark />
          </SheetTitle>
          <SheetDescription className="sr-only">
            Navigation menu for Ferok marketplace
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items..."
              className="h-10 rounded-full bg-surface-subtle pl-9 pr-4"
            />
          </form>

          {/* Primary Links */}
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <SheetClose
                  key={link.href}
                  render={
                    <Link
                      href={link.href}
                      className={cn(
                        "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-surface-subtle",
                      )}
                    />
                  }
                  nativeButton={false}
                >
                  {link.label}
                </SheetClose>
              )
            })}
          </nav>

          <Separator />

          {/* Quick Actions */}
          <div className="flex flex-col gap-2">
            <SheetClose
              render={<Link href="/become-seller" />}
              nativeButton={false}
            >
              <Button variant="secondary" className="w-full rounded-full">
                Start Selling
              </Button>
            </SheetClose>
          </div>
        </div>

        {/* Sticky Bottom Account Block */}
        <div className="mt-auto border-t border-border-subtle bg-surface-subtle/60 p-5">
          {user ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarImage src={user.image || undefined} alt={user.name} />
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <SheetClose render={<Link href={dashboardPath} />} nativeButton={false}>
                  <Button variant="outline" size="sm" className="w-full justify-start rounded-full">
                    <LayoutDashboard data-icon="inline-start" aria-hidden="true" />
                    Dashboard
                  </Button>
                </SheetClose>
                <SheetClose
                  render={
                    <Link
                      href={
                        user.role === "seller" && user.sellerStatus === "approved"
                          ? "/dashboard/seller/purchases"
                          : "/dashboard/user/orders"
                      }
                    />
                  }
                  nativeButton={false}
                >
                  <Button variant="outline" size="sm" className="w-full justify-start rounded-full">
                    <ShoppingBag data-icon="inline-start" aria-hidden="true" />
                    Orders
                  </Button>
                </SheetClose>
                {user.role === "seller" && user.sellerStatus === "approved" ? (
                  <SheetClose
                    render={<Link href="/dashboard/seller/listings" />}
                    nativeButton={false}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start rounded-full"
                    >
                      <ListChecks data-icon="inline-start" aria-hidden="true" />
                      My Listings
                    </Button>
                  </SheetClose>
                ) : null}
                <SheetClose
                  render={
                    <Link
                      href={
                        user.role === "seller" && user.sellerStatus === "approved"
                          ? "/dashboard/seller/profile"
                          : "/dashboard/user/profile"
                      }
                    />
                  }
                  nativeButton={false}
                >
                  <Button variant="outline" size="sm" className="w-full justify-start rounded-full">
                    <UserRound data-icon="inline-start" aria-hidden="true" />
                    Profile
                  </Button>
                </SheetClose>
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="w-full rounded-full"
                onClick={handleLogout}
              >
                <LogOut data-icon="inline-start" aria-hidden="true" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <SheetClose render={<Link href="/login" />} nativeButton={false}>
                <Button variant="outline" className="w-full rounded-full">
                  Login
                </Button>
              </SheetClose>
              <SheetClose render={<Link href="/register" />} nativeButton={false}>
                <Button className="w-full rounded-full">Register</Button>
              </SheetClose>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
