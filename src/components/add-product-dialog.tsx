"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { createProduct, updateProduct } from "@/app/(app)/products/actions"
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
import type { Product, ProductCategory } from "@/lib/domain"

const categories: ProductCategory[] = [
  "Booster Box",
  "Elite Trainer Box",
  "Booster Bundle",
  "Tin",
  "Single Card",
  "Blister Pack",
]

export function AddProductDialog({
  product,
  children,
}: {
  product?: Product
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isEdit = Boolean(product)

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
                if (product) {
                  await updateProduct(product.id, formData)
                  toast.success("Product updated")
                } else {
                  await createProduct(formData)
                  toast.success("Product added")
                }
                setOpen(false)
              } catch (error) {
                toast.error(isEdit ? "Couldn't update product" : "Couldn't add product", {
                  description: error instanceof Error ? error.message : "Unknown error",
                })
              }
            })
          }}
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>
              {isEdit ? "Update this product's catalog details." : "Add a product to the catalog."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={product?.name}
                placeholder="Prismatic Evolutions Booster Box"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={product?.category} required>
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="setName">Set</Label>
                <Input
                  id="setName"
                  name="setName"
                  required
                  defaultValue={product?.setName}
                  placeholder="Prismatic Evolutions"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sku">SKU (optional)</Label>
              <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
