import { MessagesPanel } from "@/components/dashboard/messages-panel"

export default function UserMessagesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Chat directly with sellers about listings you&apos;re interested in.
        </p>
      </div>
      <MessagesPanel />
    </div>
  )
}
