import { jsPDF } from "jspdf"
import { formatDate, formatShortId } from "./format"
import type { Order } from "./types"

export function downloadOrderReceiptPdf(order: Order): void {
  const doc = new jsPDF()

  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.setTextColor(15, 92, 84)
  doc.text("Ferok", 20, 26)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(86, 99, 94)
  doc.text("Community Buy & Sell Marketplace", 20, 33)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(20, 28, 25)
  doc.text(`Payment Receipt ${formatShortId(order._id)}`, 20, 50)

  doc.setDrawColor(220, 226, 214)
  doc.line(20, 55, 190, 55)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10.5)
  const rows: [string, string][] = [
    ["Order ID", order._id],
    ["Transaction ID", order.payment?.transactionId || "Pending"],
    ["Date", formatDate(order.payment?.createdAt || order.createdAt)],
    ["Payment Status", order.paymentStatus.toUpperCase()],
    ["Order Status", order.status.toUpperCase()],
    ["Item", order.listing?.title || "Pre-owned listing"],
    ["Seller", order.seller?.businessName || order.seller?.name || "Verified Seller"],
    ["Buyer", order.buyer?.name || "Buyer"],
    ["Shipping Address", order.shippingAddress || "—"],
    ["Payment Method", (order.payment?.method || "Stripe").toUpperCase()],
  ]

  let y = 66
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "bold")
    doc.setTextColor(86, 99, 94)
    doc.text(label, 20, y)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(20, 28, 25)
    const wrapped = doc.splitTextToSize(value, 115)
    doc.text(wrapped, 72, y)
    y += Math.max(8, wrapped.length * 6 + 2)
  }

  doc.line(20, y + 4, 190, y + 4)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.setTextColor(15, 92, 84)
  doc.text("Total Paid", 20, y + 16)
  doc.text(`BDT ${Math.round(order.amount).toLocaleString("en-US")}`, 190, y + 16, {
    align: "right",
  })

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(117, 130, 109)
  doc.text(
    "Thank you for choosing circular commerce with Ferok.",
    20,
    Math.min(280, y + 36),
  )

  doc.save(`ferok-receipt-${order._id.slice(-6).toUpperCase()}.pdf`)
}
