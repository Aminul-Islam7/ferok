import { ListingForm } from "@/components/dashboard/listing-form"

export default function CreateListingPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Create Listing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          New listings enter pending review before appearing in the public marketplace.
        </p>
      </div>
      <ListingForm />
    </div>
  )
}
