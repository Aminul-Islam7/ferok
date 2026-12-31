import { OrdersView } from "@/components/dashboard/orders-view"

export default function UserOrdersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track deliveries, download paid PDF receipts, and leave reviews after arrival.
        </p>
      </div>
      <OrdersView mode="purchases" detailBasePath="/dashboard/user/orders" />
    </div>
  )
}
