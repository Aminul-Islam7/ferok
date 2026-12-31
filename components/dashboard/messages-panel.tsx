"use client"

import { useEffect, useState } from "react"
import { ArrowUp, MessageSquare } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/shared/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { apiRequest, ApiError } from "@/lib/api"
import { authClient, getClientJwtToken } from "@/lib/auth-client"
import { formatBDT, getInitials } from "@/lib/format"
import type { ChatMessage, ConversationThread } from "@/lib/types"
import { cn } from "@/lib/utils"

export function MessagesPanel() {
  const { data: session } = authClient.useSession()
  const [threads, setThreads] = useState<ConversationThread[]>([])
  const [active, setActive] = useState<ConversationThread | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let mounted = true
    async function init() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<ConversationThread[]>("/api/messages/conversations", { token })
        if (!mounted) return
        setThreads(data)
        if (data.length > 0) setActive(data[0])
      } catch {
        if (mounted) setThreads([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void init()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!active) return
    async function loadMessages() {
      try {
        const token = await getClientJwtToken()
        const data = await apiRequest<ChatMessage[]>(
          `/api/messages/listing/${active!.listingId}?otherUserId=${active!.otherUserId}`,
          { token },
        )
        setMessages(data)
      } catch {
        setMessages([])
      }
    }
    void loadMessages()
  }, [active])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!active || !text.trim() || sending) return
    setSending(true)
    try {
      const token = await getClientJwtToken()
      const created = await apiRequest<ChatMessage>(
        `/api/messages/listing/${active.listingId}`,
        {
          method: "POST",
          token,
          body: { text: text.trim(), receiverId: active.otherUserId },
        },
      )
      setMessages((prev) => [...prev, created])
      setText("")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not send message")
    } finally {
      setSending(false)
    }
  }

  if (loading) return <div className="h-80 animate-pulse rounded-3xl bg-surface-subtle" />

  if (!threads.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No conversations yet"
        description="Start a conversation with any seller directly from a listing detail page."
        actionLabel="Browse Listings"
        actionHref="/listings"
      />
    )
  }

  return (
    <div className="grid min-h-[460px] overflow-hidden rounded-3xl bg-card shadow-ambient md:grid-cols-12">
      {/* Threads */}
      <div className="flex flex-col border-b border-border-subtle md:col-span-4 md:border-r md:border-b-0">
        {threads.map((thread) => {
          const isSelected =
            active?.listingId === thread.listingId &&
            active?.otherUserId === thread.otherUserId
          return (
            <button
              key={`${thread.listingId}-${thread.otherUserId}`}
              type="button"
              onClick={() => setActive(thread)}
              className={cn(
                "flex items-center gap-3 border-b border-border-subtle p-4 text-left transition-colors",
                isSelected ? "bg-primary/10" : "hover:bg-surface-subtle",
              )}
            >
              <Avatar className="size-10 shrink-0">
                <AvatarImage src={thread.otherUser?.profileImage || undefined} alt="" />
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(thread.otherUser?.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {thread.otherUser?.name || "Member"}
                </p>
                <p className="truncate text-xs text-primary">
                  {thread.listing?.title || "Listing"}
                </p>
                <p className="truncate text-xs text-muted-foreground">{thread.lastMessage}</p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Messages */}
      <div className="flex flex-col md:col-span-8">
        {active ? (
          <>
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div>
                <p className="text-sm font-semibold">{active.otherUser?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {active.listing?.title} ·{" "}
                  <span className="tabular-nums">
                    {active.listing ? formatBDT(active.listing.price) : ""}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-5">
              {messages.map((msg) => {
                const mine = msg.senderId === session?.user?.id
                return (
                  <div
                    key={msg._id}
                    className={cn(
                      "max-w-[78%] rounded-2xl px-3.5 py-2 text-sm",
                      mine
                        ? "self-end rounded-br-md bg-primary text-primary-foreground"
                        : "self-start rounded-bl-md bg-surface-subtle text-foreground",
                    )}
                  >
                    {msg.text}
                  </div>
                )
              })}
            </div>
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-border-subtle p-3.5"
            >
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a reply..."
                className="h-10 flex-1 rounded-full bg-surface-subtle px-4"
              />
              <Button
                type="submit"
                size="icon"
                disabled={sending || !text.trim()}
                aria-label="Send reply"
                className="size-10 rounded-full"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </Button>
            </form>
          </>
        ) : null}
      </div>
    </div>
  )
}
