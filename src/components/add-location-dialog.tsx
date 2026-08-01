"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createLocation, updateLocation } from "@/app/(app)/locations/actions"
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
import type { Location } from "@/lib/domain"

export function AddLocationDialog({
  location,
  children,
}: {
  location?: Location
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isEdit = Boolean(location)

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
                if (location) {
                  await updateLocation(location.id, formData)
                  toast.success("Location updated")
                } else {
                  await createLocation(formData)
                  toast.success("Location added")
                }
                setOpen(false)
              } catch (error) {
                toast.error(isEdit ? "Couldn't update location" : "Couldn't add location", {
                  description: error instanceof Error ? error.message : "Unknown error",
                })
              }
            })
          }}
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit location" : "Add location"}</DialogTitle>
            <DialogDescription>Where physical stock can be stored.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required defaultValue={location?.name} placeholder="Garage" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add location"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
