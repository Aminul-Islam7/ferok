import Link from "next/link"
import { Ban } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PaymentCancelPage() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-status-pending-bg text-status-pending-fg">
        <Ban className="size-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-3xl font-bold">Payment Cancelled</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        No charge was made. You can return to the marketplace or complete your order from
        your dashboard anytime while the item remains available.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button className="rounded-full px-6" render={<Link href="/listings" />} nativeButton={false}>
          Browse Listings
        </Button>
        <Button
          variant="outline"
          className="rounded-full px-6"
          render={<Link href="/dashboard/user/orders" />}
          nativeButton={false}
        >
          My Orders
        </Button>
      </div>
    </div>
  )
}
