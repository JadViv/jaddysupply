import { PlusIcon, PencilIcon } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { AddProductDialog } from "@/components/add-product-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/format"
import { getProducts, getInventoryLots } from "@/lib/queries"

export default async function ProductsPage() {
  const [products, inventoryLots] = await Promise.all([getProducts(), getInventoryLots()])

  return (
    <>
      <SiteHeader title="Products" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="flex items-center justify-end px-4 lg:px-6">
              <AddProductDialog>
                <Button size="sm">
                  <PlusIcon />
                  Add product
                </Button>
              </AddProductDialog>
            </div>
            <div className="px-4 lg:px-6">
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Set</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Units on hand</TableHead>
                      <TableHead className="text-right">Avg. cost</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                          No products yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      products.map((product) => {
                        const lots = inventoryLots.filter((l) => l.productId === product.id)
                        const units = lots.reduce((sum, l) => sum + l.quantityOnHand, 0)
                        const avgCost =
                          lots.length > 0
                            ? lots.reduce((sum, l) => sum + l.costPerUnit, 0) / lots.length
                            : 0
                        return (
                          <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell className="text-muted-foreground">{product.setName}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{product.category}</Badge>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{units}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {lots.length > 0 ? formatCurrency(avgCost) : "—"}
                            </TableCell>
                            <TableCell>
                              <AddProductDialog product={product}>
                                <Button variant="ghost" size="icon" className="size-8">
                                  <PencilIcon />
                                  <span className="sr-only">Edit product</span>
                                </Button>
                              </AddProductDialog>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
