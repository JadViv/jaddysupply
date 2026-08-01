import { SiteHeader } from "@/components/site-header"
import { RecordSaleDialog } from "@/components/record-sale-dialog"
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
import { formatCurrency, formatDate } from "@/lib/format"
import { getLot, getProduct, getRetailer, saleProfit } from "@/lib/domain"
import { getSales, getInventoryLots, getProducts, getRetailers } from "@/lib/queries"
import { PlusIcon, PencilIcon } from "lucide-react"

export default async function SalesPage() {
  const [sales, inventoryLots, products, retailers] = await Promise.all([
    getSales(),
    getInventoryLots(),
    getProducts(),
    getRetailers(),
  ])
  const sorted = [...sales].sort((a, b) => b.saleDate.localeCompare(a.saleDate))

  return (
    <>
      <SiteHeader title="Sales" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="flex items-center justify-end px-4 lg:px-6">
              <RecordSaleDialog lots={inventoryLots} products={products}>
                <Button size="sm">
                  <PlusIcon />
                  Record sale
                </Button>
              </RecordSaleDialog>
            </div>
            <div className="px-4 lg:px-6">
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Retailer</TableHead>
                      <TableHead>Platform</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price / unit</TableHead>
                      <TableHead className="text-right">Fees</TableHead>
                      <TableHead className="text-right">Profit</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sorted.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                          No sales recorded yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      sorted.map((sale) => {
                        const lot = getLot(inventoryLots, sale.lotId)
                        const product = lot ? getProduct(products, lot.productId) : undefined
                        const retailer = lot ? getRetailer(retailers, lot.retailerId) : undefined
                        const profit = saleProfit(sale, inventoryLots)
                        return (
                          <TableRow key={sale.id}>
                            <TableCell className="font-medium">{product?.name}</TableCell>
                            <TableCell>{retailer?.name}</TableCell>
                            <TableCell className="text-muted-foreground">{sale.platform}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(sale.saleDate)}</TableCell>
                            <TableCell className="text-right tabular-nums">{sale.quantity}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatCurrency(sale.pricePerUnit)}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatCurrency(sale.fees)}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              <Badge
                                variant="outline"
                                className={
                                  profit >= 0
                                    ? "border-transparent bg-primary/10 text-primary"
                                    : "border-transparent bg-destructive/10 text-destructive"
                                }
                              >
                                {formatCurrency(profit)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <RecordSaleDialog lots={inventoryLots} products={products} sale={sale}>
                                <Button variant="ghost" size="icon" className="size-8">
                                  <PencilIcon />
                                  <span className="sr-only">Edit sale</span>
                                </Button>
                              </RecordSaleDialog>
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
