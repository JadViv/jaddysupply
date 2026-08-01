"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createRetailer, updateRetailer } from "@/app/(app)/retailers/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Retailer } from "@/lib/domain"

export function AddRetailerDialog({
  retailer,
  children,
}: {
  retailer?: Retailer
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isEdit = Boolean(retailer)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children as React.ReactElement} />
      <DialogContent className="sm:max-w-md">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget)
            startTransition(async () => {
              try {
                if (retailer) {
                  await updateRetailer(retailer.id, formData)
                  toast.success("Retailer updated")
                } else {
                  await createRetailer(formData)
                  toast.success("Retailer added")
                }
                setOpen(false)
              } catch (error) {
                toast.error(isEdit ? "Couldn't update retailer" : "Couldn't add retailer", {
                  description: error instanceof Error ? error.message : "Unknown error",
                })
              }
            })
          }}
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit retailer" : "Add retailer"}</DialogTitle>
            <DialogDescription>
              Sender domains are used to route confirmation emails to this retailer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required defaultValue={retailer?.name} placeholder="Target" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="senderDomains">Sender domains</Label>
              <Input
                id="senderDomains"
                name="senderDomains"
                defaultValue={retailer?.senderDomains.join(", ")}
                placeholder="target.com, target.ca"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add retailer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
