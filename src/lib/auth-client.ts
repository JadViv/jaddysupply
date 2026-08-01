import { createAuthClient } from "better-auth/react"
import { genericOAuthClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [genericOAuthClient()],
})

export const { signOut, useSession } = authClient

export function signInWithJadlab(callbackURL = "/") {
  return authClient.signIn.oauth2({ providerId: "jadlab", callbackURL })
}
