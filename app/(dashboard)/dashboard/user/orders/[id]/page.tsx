import { OrderDetailView } from "@/components/dashboard/order-detail-view"

export default async function UserOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <OrderDetailView orderId={id} backHref="/dashboard/user/orders" />
}
