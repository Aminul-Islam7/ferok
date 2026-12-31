"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  ShoppingBag,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { getInitials } from "@/lib/format"
import { getDashboardPathForRole, type HeaderUser } from "@/lib/roles"

type UserMenuProps = {
  user: HeaderUser
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter()
  const dashboardPath = getDashboardPathForRole(user.role)
  const profilePath =
    user.role === "seller" && user.sellerStatus === "approved"
      ? "/dashboard/seller/profile"
      : "/dashboard/user/profile"
  const ordersPath =
    user.role === "seller" && user.sellerStatus === "approved"
      ? "/dashboard/seller/purchases"
      : "/dashboard/user/orders"

  async function handleLogout() {
    await authClient.signOut()
    toast.success("Signed out")
    router.push("/")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-10 gap-2 rounded-full pl-1 pr-2.5"
            aria-label="Account menu"
          />
        }
      >
        <Avatar className="size-8">
          <AvatarImage src={user.image || undefined} alt={user.name} />
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[110px] truncate text-sm font-medium xl:inline">
          {user.name.split(" ")[0]}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
            <span className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={<Link href={dashboardPath} />}
          >
            <LayoutDashboard aria-hidden="true" />
            {user.role === "seller" ? "Seller Dashboard" : "Dashboard"}
          </DropdownMenuItem>
          {user.role === "seller" && user.sellerStatus === "approved" ? (
            <>
              <DropdownMenuItem render={<Link href="/dashboard/user" />}>
                <ShoppingBag aria-hidden="true" />
                Buyer Dashboard
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/dashboard/seller/listings" />}
              >
                <ListChecks aria-hidden="true" />
                My Listings
              </DropdownMenuItem>
            </>
          ) : null}
          <DropdownMenuItem render={<Link href={ordersPath} />}>
            <ShoppingBag aria-hidden="true" />
            My Orders
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={profilePath} />}>
            <UserRound aria-hidden="true" />
            Profile Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={handleLogout}
          >
            <LogOut aria-hidden="true" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
