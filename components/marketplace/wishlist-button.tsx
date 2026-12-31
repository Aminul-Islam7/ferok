"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { apiRequest, ApiError } from "@/lib/api"
import { authClient, getClientJwtToken } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type WishlistButtonProps = {
  listingId: string
  initialSaved?: boolean
  variant?: "overlay" | "outline"
  className?: string
  onToggle?: (saved: boolean) => void
}

export function WishlistButton({
  listingId,
  initialSaved = false,
  variant = "overlay",
  className,
  onToggle,
}: WishlistButtonProps) {
  const [saved, setSaved] = useState(initialSaved)
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const { data: session } = authClient.useSession()

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${listingId}`)}`)
      return
    }

    setPending(true)
    try {
      const token = await getClientJwtToken()
      const res = await apiRequest<{ saved: boolean }>(`/api/users/me/wishlist/${listingId}`, {
        method: "POST",
        token,
      })
      setSaved(res.saved)
      onToggle?.(res.saved)
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update wishlist")
    } finally {
      setPending(false)
    }
  }

  if (variant === "outline") {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={handleToggle}
        aria-pressed={saved}
        className={cn("rounded-full", className)}
      >
        <Heart
          data-icon="inline-start"
          aria-hidden="true"
          className={cn(saved && "fill-current text-destructive")}
        />
        {saved ? "Saved" : "Save"}
      </Button>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            disabled={pending}
            onClick={handleToggle}
            aria-pressed={saved}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-ambient backdrop-blur-sm transition-colors hover:bg-card",
              saved && "text-destructive",
              className,
            )}
          />
        }
      >
        <Heart className={cn("size-4", saved && "fill-current")} aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>
        {saved ? "Remove from wishlist" : "Save to wishlist"}
      </TooltipContent>
    </Tooltip>
  )
}
