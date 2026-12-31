import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Tone = "approved" | "pending" | "rejected" | "sold"

const STATUS_MAP: Record<string, { label: string; tone: Tone }> = {
  active: { label: "Active", tone: "approved" },
  approved: { label: "Approved", tone: "approved" },
  paid: { label: "Paid", tone: "approved" },
  confirmed: { label: "Confirmed", tone: "approved" },
  delivered: { label: "Delivered", tone: "approved" },
  verified: { label: "Verified", tone: "approved" },
  pending: { label: "Pending", tone: "pending" },
  shipped: { label: "Shipped", tone: "pending" },
  "like-new": { label: "Like new", tone: "approved" },
  new: { label: "Brand new", tone: "approved" },
  refurbished: { label: "Refurbished", tone: "pending" },
  used: { label: "Used", tone: "sold" },
  rejected: { label: "Rejected", tone: "rejected" },
  cancelled: { label: "Cancelled", tone: "rejected" },
  failed: { label: "Failed", tone: "rejected" },
  refunded: { label: "Refunded", tone: "rejected" },
  banned: { label: "Suspended", tone: "rejected" },
  sold: { label: "Sold", tone: "sold" },
  unpaid: { label: "Unpaid", tone: "sold" },
  inactive: { label: "Inactive", tone: "sold" },
}

const TONE_CLASS: Record<Tone, string> = {
  approved: "bg-status-approved-bg text-status-approved-fg",
  pending: "bg-status-pending-bg text-status-pending-fg",
  rejected: "bg-status-rejected-bg text-status-rejected-fg",
  sold: "bg-status-sold-bg text-status-sold-fg",
}

type StatusBadgeProps = {
  status: string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toLowerCase()
  const config = STATUS_MAP[key] || { label: status, tone: "sold" as Tone }
  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-0 font-medium capitalize",
        TONE_CLASS[config.tone],
        className,
      )}
    >
      {label || config.label}
    </Badge>
  )
}
