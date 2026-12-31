export default function PrivacyPage() {
  return (
    <article className="container max-w-3xl py-12 md:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Privacy Policy
      </h1>
      <div className="mt-6 flex flex-col gap-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          Ferok collects only the information needed to operate verified accounts, moderate
          listings, process Stripe orders, and maintain community safety.
        </p>
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground">
            1. Data Protection
          </h2>
          <p className="mt-2">
            Private account fields such as email addresses, phone numbers, and seller
            verification documents are never shared with the public AI assistant or exposed
            in public listing API responses.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground">
            2. Payment Security
          </h2>
          <p className="mt-2">
            Card details are entered directly on Stripe&apos;s hosted checkout page and never
            stored on Ferok servers.
          </p>
        </section>
      </div>
    </article>
  )
}
