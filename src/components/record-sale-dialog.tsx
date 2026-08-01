"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createSale, updateSale } from "@/app/(app)/sales/actions"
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
import type { InventoryLot, Product, Sale } from "@/lib/domain"
import { getProduct } from "@/lib/domain"

export function RecordSaleDialog({
  lots,
  products,
  sale,
  children,
}: {
  lots: InventoryLot[]
  products: Product[]
  sale?: Sale
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isEdit = Boolean(sale)

  const sellableLots = lots.filter((l) => l.quantityOnHand > 0)
  const editingLot = sale ? lots.find((l) => l.id === sale.lotId) : undefined
  const editingProduct = editingLot ? getProduct(products, editingLot.productId) : undefined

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
                if (sale) {
                  await updateSale(sale.id, formData)
                  toast.success("Sale updated")
                } else {
                  await createSale(formData)
                  toast.success("Sale recorded")
                }
                setOpen(false)
              } catch (error) {
                toast.error(isEdit ? "Couldn't update sale" : "Couldn't record sale", {
                  description: error instanceof Error ? error.message : "Unknown error",
                })
              }
            })
          }}
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit sale" : "Record sale"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Changing quantity adjusts the lot's stock on hand accordingly."
                : "Selling from a lot decreases its quantity on hand."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {isEdit ? (
              <div className="grid gap-2">
                <Label>Product</Label>
                <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
                  {editingProduct?.name ?? "Unknown product"}
                </div>
              </div>
            ) : (
              <div className="grid gap-2">
                <Label htmlFor="lot">Inventory lot</Label>
                <Select name="lot" required>
                  <SelectTrigger id="lot" className="w-full">
                    <SelectValue placeholder="Select a lot" />
                  </SelectTrigger>
                  <SelectContent>
                    {sellableLots.map((lot) => {
                      const product = getProduct(products, lot.productId)
                      return (
                        <SelectItem key={lot.id} value={lot.id}>
                          {product?.name} — {lot.quantityOnHand} on hand
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={sale?.quantity}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pricePerUnit">Price / unit</Label>
                <Input
                  id="pricePerUnit"
                  name="pricePerUnit"
                  type="number"
                  min={0}
                  step={0.01}
                  defaultValue={sale?.pricePerUnit}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="platform">Platform</Label>
                <Input
                  id="platform"
                  name="platform"
                  required
                  defaultValue={sale?.platform}
                  placeholder="eBay"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="fees">Fees</Label>
                <Input
                  id="fees"
                  name="fees"
                  type="number"
                  min={0}
                  step={0.01}
                  defaultValue={sale?.fees ?? 0}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="saleDate">Sale date</Label>
              <Input
                id="saleDate"
                name="saleDate"
                type="date"
                defaultValue={sale?.saleDate}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Record sale"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
