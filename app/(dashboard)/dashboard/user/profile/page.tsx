import { ProfileForm } from "@/components/dashboard/profile-form"

export default function UserProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your name, avatar, phone number, and default shipping address.
        </p>
      </div>
      <ProfileForm />
    </div>
  )
}
