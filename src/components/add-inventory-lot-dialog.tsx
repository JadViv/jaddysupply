"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createInventoryLot, updateInventoryLot } from "@/app/(app)/inventory/actions"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { InventoryLot, Product, Retailer, Location } from "@/lib/domain"

export function AddInventoryLotDialog({
  products,
  retailers,
  locations,
  lot,
  children,
}: {
  products: Product[]
  retailers: Retailer[]
  locations: Location[]
  lot?: InventoryLot
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isEdit = Boolean(lot)

  const productMap = new Map(products.map((p) => [p.id, p.name]))
  const retailerMap = new Map(retailers.map((r) => [r.id, r.name]))
  const locationMap = new Map(locations.map((l) => [l.id, l.name]))

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget)
            startTransition(async () => {
              try {
                if (lot) {
                  await updateInventoryLot(lot.id, formData)
                  toast.success("Inventory lot updated")
                } else {
                  await createInventoryLot(formData)
                  toast.success("Inventory lot added")
                }
                setOpen(false)
              } catch (error) {
                toast.error(isEdit ? "Couldn't update lot" : "Couldn't add lot", {
                  description: error instanceof Error ? error.message : "Unknown error",
                })
              }
            })
          }}
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit inventory lot" : "Add inventory lot"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this batch of stock."
                : "Record a batch of stock acquired at one cost."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="product">Product</Label>
              <Select name="product" defaultValue={lot?.productId} required>
                <SelectTrigger id="product" className="w-full">
                  <SelectValue placeholder="Select a product">
                    {(value: string) => productMap.get(value) ?? "Select a product"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="retailer">Retailer</Label>
                <Select name="retailer" defaultValue={lot?.retailerId} required>
                  <SelectTrigger id="retailer" className="w-full">
                    <SelectValue placeholder="Select">
                      {(value: string) => retailerMap.get(value) ?? "Select"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {retailers.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Select name="location" defaultValue={lot?.locationId} required>
                  <SelectTrigger id="location" className="w-full">
                    <SelectValue placeholder="Select">
                      {(value: string) => locationMap.get(value) ?? "Select"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity on hand</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={lot?.quantityOnHand}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cost">Cost / unit</Label>
                <Input
                  id="cost"
                  name="cost"
                  type="number"
                  min={0}
                  step={0.01}
                  defaultValue={lot?.costPerUnit}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="listPrice">List price</Label>
                <Input
                  id="listPrice"
                  name="listPrice"
                  type="number"
                  min={0}
                  step={0.01}
                  defaultValue={lot?.targetResalePrice}
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="acquiredDate">Acquired date</Label>
              <Input
                id="acquiredDate"
                name="acquiredDate"
                type="date"
                defaultValue={lot?.acquiredDate}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add lot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
