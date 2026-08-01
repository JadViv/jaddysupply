import Link from "next/link"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { ChartProfitByRetailer } from "@/components/chart-profit-by-retailer"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import { ConfidenceBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  inventoryValue,
  unitsOnHand,
  totalProfit,
  ordersNeedingReview,
  profitByRetailer,
  profitOverTime,
  getRetailer,
  getProduct,
  getLot,
  saleProfit,
} from "@/lib/domain"
import { getInventoryLots, getSales, getOrders, getRetailers, getProducts } from "@/lib/queries"

export default async function DashboardPage() {
  const [lots, sales, orders, retailers, products] = await Promise.all([
    getInventoryLots(),
    getSales(),
    getOrders(),
    getRetailers(),
    getProducts(),
  ])
  const needsReview = ordersNeedingReview(orders)
  const recentSales = [...sales].sort((a, b) => b.saleDate.localeCompare(a.saleDate)).slice(0, 5)

  return (
    <>
      <SiteHeader title="Dashboard" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <SectionCards
              inventoryValue={inventoryValue(lots)}
              unitsOnHand={unitsOnHand(lots)}
              totalProfit={totalProfit(sales, lots)}
              needsReviewCount={needsReview.length}
            />
            <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-3 lg:px-6">
              <div className="lg:col-span-2">
                <ChartAreaInteractive data={profitOverTime(sales, lots)} />
              </div>
              <ChartProfitByRetailer data={profitByRetailer(retailers, lots, sales)} />
            </div>

            <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-2 lg:px-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Needs review</CardTitle>
                    <CardDescription>Orders with low parse confidence</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" render={<Link href="/orders" />}>
                    View all
                  </Button>
                </CardHeader>
                <CardContent>
                  {needsReview.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nothing needs your attention.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {needsReview.map((order) => {
                        const retailer = getRetailer(retailers, order.retailerId)
                        return (
                          <Link
                            key={order.id}
                            href={`/orders/${order.id}`}
                            className="flex items-center justify-between rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
                          >
                            <div className="flex flex-col gap-1">
                              <span className="font-medium">
                                {retailer?.name} · {order.orderNumber}
                              </span>
                              <span className="text-muted-foreground">
                                {formatDate(order.orderDate)} · {formatCurrency(order.total)}
                              </span>
                            </div>
                            <ConfidenceBadge confidence={order.parseConfidence} />
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent sales</CardTitle>
                    <CardDescription>Latest fulfilled sales, most recent first</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" render={<Link href="/sales" />}>
                    View all
                  </Button>
                </CardHeader>
                <CardContent className="px-0 sm:px-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Profit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentSales.map((sale) => {
                        const lot = getLot(lots, sale.lotId)
                        const product = lot ? getProduct(products, lot.productId) : undefined
                        const profit = saleProfit(sale, lots)
                        return (
                          <TableRow key={sale.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{product?.name ?? "Unknown"}</span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(sale.saleDate)} · {sale.platform} · x{sale.quantity}
                                </span>
                              </div>
                            </TableCell>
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
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
