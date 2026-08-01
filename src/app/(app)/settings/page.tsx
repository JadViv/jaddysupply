import { CheckCircle2Icon, CircleIcon, MailIcon } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { SyncEmailButton } from "@/components/sync-email-button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getRetailers, getEmailScanState } from "@/lib/queries"
import { getParserForRetailer } from "@/lib/email-parsers"

export default async function SettingsPage() {
  const [retailers, scanState] = await Promise.all([getRetailers(), getEmailScanState()])
  const scanStateByRetailer = new Map(scanState.map((s) => [s.retailerId, s]))
  const imapConfigured = Boolean(
    process.env.ICLOUD_IMAP_USER && process.env.ICLOUD_IMAP_APP_PASSWORD
  )

  const setupSteps = [
    {
      title: "Neon Postgres database",
      description: "Connection string for local dev and Vercel.",
      done: true,
    },
    {
      title: "iCloud IMAP app-specific password",
      description: "Generated at appleid.apple.com, for order-confirmation email access.",
      done: imapConfigured,
    },
    {
      title: "auth.jadlab.net OIDC client",
      description: "Client ID/secret + redirect URI registered for this app.",
      done: true,
    },
    {
      title: "jaddysupply.com DNS",
      description: "Confirm current DNS host for the final Vercel domain hookup.",
      done: false,
    },
  ]

  return (
    <>
      <SiteHeader title="Settings" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-2 lg:px-6">
              <Card id="help">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MailIcon className="size-4" />
                    Email sync
                  </CardTitle>
                  <CardDescription>
                    {imapConfigured
                      ? "IMAP polling for order confirmations (also runs on a schedule via Vercel Cron)"
                      : "Not configured — set ICLOUD_IMAP_USER and ICLOUD_IMAP_APP_PASSWORD"}
                  </CardDescription>
                  {imapConfigured && (
                    <CardAction>
                      <SyncEmailButton />
                    </CardAction>
                  )}
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {retailers.map((retailer) => {
                    const state = scanStateByRetailer.get(retailer.id)
                    const hasParser = Boolean(getParserForRetailer(retailer.slug))
                    return (
                      <div
                        key={retailer.id}
                        className="flex items-center justify-between rounded-lg border p-3 text-sm"
                      >
                        <span className="font-medium">{retailer.name}</span>
                        {!hasParser ? (
                          <Badge variant="outline" className="text-muted-foreground">
                            No parser
                          </Badge>
                        ) : state?.lastScannedAt ? (
                          <Badge
                            variant="outline"
                            className="border-transparent bg-primary/10 text-primary"
                          >
                            Synced {state.lastScannedAt.toLocaleString()}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            Not synced yet
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Setup checklist</CardTitle>
                  <CardDescription>Needed before later build phases</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {setupSteps.map((step) => (
                    <div key={step.title} className="flex items-start gap-3 rounded-lg border p-3 text-sm">
                      {step.done ? (
                        <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                      ) : (
                        <CircleIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      )}
                      <div>
                        <div className="font-medium">{step.title}</div>
                        <div className="text-muted-foreground">{step.description}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
