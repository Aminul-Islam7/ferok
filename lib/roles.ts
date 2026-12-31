export type HeaderUser = {
  id: string
  name: string
  email: string
  image: string
  role: "user" | "seller" | "admin"
  sellerStatus: "pending" | "approved" | "rejected" | null
  isBanned: boolean
}

export function getDashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}
