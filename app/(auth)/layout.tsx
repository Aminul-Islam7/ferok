import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { BrandWordmark } from "@/components/brand/brand-mark"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button } from "@/components/ui/button"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-12">
      {/* Form Column */}
      <div className="flex flex-col lg:col-span-6 xl:col-span-5">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <BrandWordmark />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full"
              render={<Link href="/" />}
              nativeButton={false}
            >
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Home
            </Button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8 sm:px-10">
          {children}
        </div>
      </div>

      {/* Editorial Panel */}
      <div className="relative hidden overflow-hidden bg-surface-subtle lg:sticky lg:top-0 lg:col-span-6 lg:block lg:h-screen xl:col-span-7">
        <Image
          src="/images/auth-day.jpg"
          alt="Curated pre-owned leather bag, mechanical keyboard, and vintage watch in morning light"
          fill
          priority
          sizes="55vw"
          className="object-cover dark:hidden"
        />
        <Image
          src="/images/auth-night.jpg"
          alt="Curated laptop, rangefinder camera, and headphones under warm evening desk lamp"
          fill
          priority
          sizes="55vw"
          className="hidden object-cover dark:block"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-stonepine-950/75 via-stonepine-950/20 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute right-10 bottom-10 left-10 max-w-lg text-stonepine-50">
          <p className="font-display text-3xl font-semibold leading-snug tracking-tight">
            Trusted second-hand commerce built for real local communities.
          </p>
          <p className="mt-2 text-sm text-stonepine-200">
            Verified sellers, moderated listings, Stripe buyer protection, and honest
            reviews on every delivered order.
          </p>
        </div>
      </div>
    </div>
  )
}
