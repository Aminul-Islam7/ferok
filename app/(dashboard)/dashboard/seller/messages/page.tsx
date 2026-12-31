import { MessagesPanel } from "@/components/dashboard/messages-panel"

export default function SellerMessagesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Respond to buyer questions about your listings.
        </p>
      </div>
      <MessagesPanel />
    </div>
  )
}
