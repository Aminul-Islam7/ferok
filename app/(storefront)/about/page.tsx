import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AboutPage() {
  return (
    <div className="container flex flex-col gap-14 py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col gap-4 lg:col-span-6">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Built for calmer, safer second-hand trade.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Ferok brings structure and trust to community buying and selling across
            Bangladesh. Instead of digging through unverified social media threads, members
            trade inside a moderated marketplace where every seller is vetted, every listing
            is screened, and every online payment is verified server-side.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              size="lg"
              className="rounded-full px-6"
              render={<Link href="/listings" />}
              nativeButton={false}
            >
              Explore Listings
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-6"
              render={<Link href="/become-seller" />}
              nativeButton={false}
            >
              Become a Seller
            </Button>
          </div>
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl shadow-ambient lg:col-span-6">
          <Image
            src="/images/community-story.jpg"
            alt="Members exchanging a pre-owned item"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: BadgeCheck,
            title: "Seller Verification",
            desc: "Every seller submits business details and NID documentation reviewed by admins before publishing a single item.",
          },
          {
            icon: ShieldCheck,
            title: "Moderated Quality",
            desc: "Listings stay pending until reviewed for accurate condition tags, fair pricing, and clear photographs.",
          },
          {
            icon: Sparkles,
            title: "Grounded AI Discovery",
            desc: "Ferok Assistant helps buyers find real listings using budget and city intent—never inventing stock or prices.",
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="flex flex-col gap-3 rounded-2xl bg-card p-6 shadow-ambient">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-semibold">{item.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
