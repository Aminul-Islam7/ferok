"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUp, Bot, Loader2, MapPin, Sparkles, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { apiRequest, ApiError } from "@/lib/api"
import { formatBDT, formatCondition, isAllowedImageUrl } from "@/lib/format"
import type { AssistantResponse, AssistantSuggestion } from "@/lib/types"
import { cn } from "@/lib/utils"

type ChatEntry = {
  id: string
  role: "user" | "assistant"
  text: string
  suggestedListings?: AssistantSuggestion[]
  gated?: boolean
  isError?: boolean
}

const STARTER_PROMPTS = [
  "Find a used iPhone under 40,000 BDT in Dhaka",
  "Show me laptops in like-new condition",
  "How do I become a verified seller?",
  "How does Stripe checkout protect buyers?",
]

export function FerokAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm the Ferok Assistant. Ask me to find pre-owned items by budget or city, compare conditions, or explain selling and Stripe checkout.",
    },
  ])
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open || !scrollRef.current) return
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, open, loading])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "j") {
        event.preventDefault()
        setOpen((prev) => !prev)
        return
      }
      if (event.key === "Escape" && open) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [open])

  const msgSeq = useRef(0)
  const nextId = (prefix: string) => {
    msgSeq.current += 1
    return `${prefix}-${msgSeq.current}`
  }

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim()
    if (!trimmed || loading) return

    const userMsg: ChatEntry = {
      id: nextId("u"),
      role: "user",
      text: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const result = await apiRequest<AssistantResponse>("/api/ai/assistant", {
        method: "POST",
        body: { message: trimmed },
      })

      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          text: result.reply,
          suggestedListings: result.suggestedListings,
          gated: result.gated,
        },
      ])
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Ferok Assistant is temporarily unavailable. Please try again."
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("e"),
          role: "assistant",
          text: message,
          isError: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="Ferok Assistant"
            className="fixed right-4 bottom-20 z-50 flex h-[min(560px,74dvh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-ambient-hover sm:right-6 sm:bottom-24"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-subtle bg-primary px-4 py-3.5 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary-foreground/15">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-semibold leading-tight">
                    Ferok Assistant
                  </h2>
                  <p className="text-[11px] opacity-80">
                    Grounded in live marketplace listings
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close Ferok Assistant"
                onClick={() => setOpen(false)}
                className="rounded-full text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>

            {/* Conversation */}
            <div
              ref={scrollRef}
              className="flex flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-4"
            >
              {messages.map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    "flex flex-col gap-2",
                    entry.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                      entry.role === "user"
                        ? "rounded-br-md bg-primary text-primary-foreground whitespace-pre-wrap"
                        : entry.isError
                          ? "rounded-bl-md bg-status-rejected-bg text-status-rejected-fg"
                          : "rounded-bl-md bg-surface-subtle text-foreground",
                    )}
                  >
                    {entry.role === "assistant" && !entry.isError ? (
                      <div className="flex flex-col gap-1.5 break-words [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:font-display [&_h1]:text-sm [&_h1]:font-bold [&_h2]:font-display [&_h2]:text-sm [&_h2]:font-bold [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-4">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            a: ({ href, children }) => {
                              const safeHref =
                                href && (href.startsWith("/") || href.startsWith("https://"))
                                  ? href
                                  : undefined
                              if (!safeHref) return <span>{children}</span>
                              if (safeHref.startsWith("/")) {
                                return (
                                  <Link href={safeHref} onClick={() => setOpen(false)}>
                                    {children}
                                  </Link>
                                )
                              }
                              return (
                                <a href={safeHref} target="_blank" rel="noreferrer">
                                  {children}
                                </a>
                              )
                            },
                          }}
                        >
                          {entry.text}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      entry.text
                    )}
                  </div>

                  {entry.suggestedListings && entry.suggestedListings.length > 0 ? (
                    <div className="flex w-full flex-col gap-2 pt-0.5">
                      {entry.suggestedListings.map((item) => (
                        <Link
                          key={item._id}
                          href={`/listings/${item._id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-border-subtle bg-background p-2 transition-colors hover:border-primary/40"
                        >
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
                            {isAllowedImageUrl(item.image) ? (
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center text-muted-foreground">
                                <Bot className="size-4" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs font-bold text-primary tabular-nums">
                              {formatBDT(item.price)}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                              <span>{formatCondition(item.condition)}</span>
                              <span aria-hidden="true">·</span>
                              <MapPin className="size-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.location}</span>
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}

              {messages.length === 1 && !loading ? (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendPrompt(prompt)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              ) : null}

              {loading ? (
                <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md bg-surface-subtle px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Searching Ferok listings...</span>
                </div>
              ) : null}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void sendPrompt(input)
              }}
              className="flex items-center gap-2 border-t border-border-subtle bg-card p-3"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return
                }}
                placeholder="Ask about items, prices, or selling..."
                aria-label="Message Ferok Assistant"
                disabled={loading}
                className="h-10 flex-1 rounded-full bg-surface-subtle px-4 text-sm"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="size-10 shrink-0 rounded-full"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </Button>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <Tooltip>
        <TooltipTrigger
          render={
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-label={open ? "Close Ferok Assistant" : "Open Ferok Assistant"}
              className="fixed right-4 bottom-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-ambient-hover transition-colors hover:bg-primary/90 sm:right-6 sm:bottom-6"
            >
              {open ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Sparkles className="size-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{open ? "Close" : "Ask Ferok"}</span>
            </motion.button>
          }
        />
        <TooltipContent side="left" className="flex items-center gap-2">
          <span>{open ? "Close assistant" : "Ask Ferok Assistant"}</span>
          <kbd className="rounded bg-background/15 px-1.5 py-0.5 font-sans text-[10px] font-medium opacity-90">
            Ctrl J
          </kbd>
        </TooltipContent>
      </Tooltip>
    </>
  )
}
