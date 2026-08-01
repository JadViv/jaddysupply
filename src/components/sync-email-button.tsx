"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { RefreshCwIcon } from "lucide-react"

import { syncEmailNow } from "@/app/(app)/settings/actions"
import { Button } from "@/components/ui/button"

export function SyncEmailButton() {
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          try {
            const summary = await syncEmailNow()
            if (summary.errors.length > 0) {
              toast.error("Sync finished with errors", {
                description: summary.errors.join("; "),
              })
            } else {
              toast.success("Sync complete", {
                description: `Scanned ${summary.scanned}, matched ${summary.matched}, ${summary.ordersCreated} new order(s), ${summary.ordersUpdated} updated.`,
              })
            }
          } catch (error) {
            toast.error("Sync failed", {
              description: error instanceof Error ? error.message : "Unknown error",
            })
          }
        })
      }}
    >
      <RefreshCwIcon className={isPending ? "animate-spin" : ""} />
      {isPending ? "Syncing…" : "Sync now"}
    </Button>
  )
}
