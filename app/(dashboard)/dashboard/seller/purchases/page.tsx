import { OrdersView } from "@/components/dashboard/orders-view"

export default function SellerPurchasesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My Purchases</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Items you bought on Ferok as a buyer.
        </p>
      </div>
      <OrdersView mode="purchases" detailBasePath="/dashboard/seller/purchases" />
    </div>
  )
}
