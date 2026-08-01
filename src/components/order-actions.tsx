"use client"

import { toast } from "sonner"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function CreateInventoryLotButton({ itemName }: { itemName: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() =>
        toast.success("Preview only", {
          description: `"${itemName}" will create a draft inventory lot once Phase 2 (Neon + Drizzle) is wired up.`,
        })
      }
    >
      <CheckIcon />
      Match / create lot
    </Button>
  )
}
