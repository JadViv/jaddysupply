import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { genericOAuth } from "better-auth/plugins/generic-oauth"
import { db } from "@/db"
import { user, session, account, verification } from "@/db/schema"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: ["https://www.jaddysupply.com"],
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: "jadlab",
          discoveryUrl: process.env.OIDC_DISCOVERY_URL!,
          clientId: process.env.OIDC_CLIENT_ID!,
          clientSecret: process.env.OIDC_CLIENT_SECRET!,
          scopes: ["openid", "profile", "email"],
          pkce: true,
        },
      ],
    }),
  ],
})
