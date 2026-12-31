import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

type BrandMarkProps = {
  size?: number
  className?: string
}

export function BrandMark({ size = 28, className }: BrandMarkProps) {
  return (
    <Image
      src="/brand/logo-mark.svg"
      alt="Ferok"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      priority
    />
  )
}

type BrandWordmarkProps = {
  className?: string
  href?: string
}

export function BrandWordmark({ className, href = "/" }: BrandWordmarkProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <BrandMark size={28} />
      <span className="font-display text-xl font-bold tracking-tight text-foreground">
        Ferok
      </span>
    </span>
  )

  if (!href) return inner
  return (
    <Link href={href} className="inline-flex items-center rounded-md">
      {inner}
    </Link>
  )
}
