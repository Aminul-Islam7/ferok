import { ProfileForm } from "@/components/dashboard/profile-form"

export default function SellerProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Seller Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your business name, store description, contact info, and avatar.
        </p>
      </div>
      <ProfileForm showBusinessFields />
    </div>
  )
}
