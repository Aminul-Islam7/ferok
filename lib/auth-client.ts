import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import type { auth } from "./auth"

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
})

export async function getClientJwtToken(): Promise<string | null> {
  const { data, error } = await authClient.token()
  if (error || !data?.token) return null
  return data.token
}
