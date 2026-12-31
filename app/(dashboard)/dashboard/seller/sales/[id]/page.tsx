import { OrderDetailView } from "@/components/dashboard/order-detail-view"

export default async function SellerSaleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <OrderDetailView orderId={id} backHref="/dashboard/seller/sales" />
}
