import { OrdersView } from "@/components/dashboard/orders-view"

export default function SellerSalesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My Sales</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review incoming buyer orders, mark items shipped, and confirm deliveries.
        </p>
      </div>
      <OrdersView mode="sales" detailBasePath="/dashboard/seller/sales" />
    </div>
  )
}
