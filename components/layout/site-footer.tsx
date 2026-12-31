"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

export function SiteFooter() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) return
    setSubscribed(true)
    setEmail("")
  }

  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface-subtle">
      <div className="container py-12 md:py-16">
        {/* Top Row: Brand & Newsletter */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <BrandWordmark />
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              A verified community marketplace for buying and selling pre-owned electronics,
              furniture, vehicles, and everyday essentials across Bangladesh with secure
              Stripe checkout.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Ferok on X"
                className="inline-flex size-9 items-center justify-center rounded-full bg-card shadow-ambient transition-colors hover:bg-primary/10"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="mailto:hello@ferok.com"
                aria-label="Email Ferok"
                className="inline-flex size-9 items-center justify-center rounded-full bg-card text-foreground shadow-ambient transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
              <a
                href="tel:+8801700000000"
                aria-label="Call Ferok"
                className="inline-flex size-9 items-center justify-center rounded-full bg-card text-foreground shadow-ambient transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <Phone className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-6 shadow-ambient lg:col-span-7">
            <h3 className="font-display text-lg font-semibold">Marketplace Dispatch</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Weekly picks for verified pre-owned deals and seller safety guides.
            </p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 text-sm font-medium text-primary">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                <span>You&apos;re subscribed to weekly Ferok updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for newsletter"
                  className="h-10 flex-1 rounded-full bg-surface-subtle px-4"
                />
                <Button type="submit" className="rounded-full px-5">
                  Subscribe
                  <ArrowRight data-icon="inline-end" aria-hidden="true" />
                </Button>
              </form>
            )}
          </div>
        </div>

        <Separator className="my-10" />

        {/* Columns */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="flex flex-col gap-2.5">
            <h4 className="font-display text-sm font-semibold text-foreground">Marketplace</h4>
            <Link href="/listings" className="text-sm text-muted-foreground hover:text-primary">
              Browse Listings
            </Link>
            <Link href="/categories" className="text-sm text-muted-foreground hover:text-primary">
              Categories
            </Link>
            <Link href="/become-seller" className="text-sm text-muted-foreground hover:text-primary">
              Start Selling
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h4 className="font-display text-sm font-semibold text-foreground">Company</h4>
            <Link href="/about" className="text-sm text-muted-foreground hover:text-primary">
              About Us
            </Link>
            <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">
              Contact
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">
              Terms of Service
            </Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary">
              Privacy Policy
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h4 className="font-display text-sm font-semibold text-foreground">Account</h4>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-primary">
              Login
            </Link>
            <Link href="/register" className="text-sm text-muted-foreground hover:text-primary">
              Register
            </Link>
            <Link href="/dashboard/user" className="text-sm text-muted-foreground hover:text-primary">
              Buyer Dashboard
            </Link>
            <Link href="/dashboard/seller" className="text-sm text-muted-foreground hover:text-primary">
              Seller Dashboard
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h4 className="font-display text-sm font-semibold text-foreground">Contact</h4>
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Banani Road 11, Dhaka 1213, Bangladesh</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
              <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>+880 1700-000000</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>hello@ferok.com</span>
            </p>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p className="tabular-nums">&copy; 2026 Ferok Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
