export default function TermsPage() {
  return (
    <article className="container max-w-3xl py-12 md:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Terms of Service
      </h1>
      <div className="mt-6 flex flex-col gap-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          Welcome to Ferok. By browsing, registering, listing items, or completing orders on
          this marketplace, you agree to follow our community safety and verification rules.
        </p>
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground">
            1. Seller Verification &amp; Moderation
          </h2>
          <p className="mt-2">
            Sellers must provide accurate business details and identification documents prior
            to listing items. Every listing undergoes administrative review before appearing
            publicly. Misleading descriptions or prohibited items will be removed.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground">
            2. Payments &amp; Refunds
          </h2>
          <p className="mt-2">
            Online transactions are processed exclusively through Stripe Checkout using
            server-verified MongoDB prices. Orders transition to confirmed only after gateway
            verification. Refund requests are reviewed by Ferok administrators.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground">
            3. Honest Reviews
          </h2>
          <p className="mt-2">
            Only buyers with delivered orders may submit a rating and comment, limited to one
            review per order. Abusive or fraudulent reviews may be removed by moderators.
          </p>
        </section>
      </div>
    </article>
  )
}
