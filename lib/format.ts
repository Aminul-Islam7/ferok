import type { ListingCondition } from "./types"

const ALLOWED_IMAGE_HOSTS = new Set([
  "i.ibb.co",
  "i.ibb.co.com",
  "images.unsplash.com",
  "lh3.googleusercontent.com",
])

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  return `৳ ${safe.toLocaleString("en-US")}`
}

export function formatDate(input?: string | Date | null): string {
  if (!input) return "—"
  const date = typeof input === "string" ? new Date(input) : input
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatCondition(condition: ListingCondition | string): string {
  switch (condition) {
    case "new":
      return "Brand new"
    case "like-new":
      return "Like new"
    case "refurbished":
      return "Refurbished"
    case "used":
    default:
      return "Used"
  }
}

export function formatShortId(id: string): string {
  if (!id) return "—"
  return `#${id.slice(-6).toUpperCase()}`
}

export function getInitials(name?: string | null): string {
  if (!name) return "F"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function isAllowedImageUrl(url?: string | null): boolean {
  if (!url) return false
  if (url.startsWith("/")) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(parsed.hostname)
  } catch {
    return false
  }
}

export function safeInternalCallback(raw?: string | null, fallback = "/dashboard/user"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback
  return raw
}
