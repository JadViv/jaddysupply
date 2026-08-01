import { notFound } from "next/navigation"
import { MailIcon } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { ConfidenceBadge, OrderStatusBadge } from "@/components/status-badge"
import { CreateInventoryLotButton } from "@/components/order-actions"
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
import { getRetailer, getProduct } from "@/lib/domain"
import { getOrder, getRetailers, getProducts } from "@/lib/queries"

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [order, retailers, products] = await Promise.all([
    getOrder(id),
    getRetailers(),
    getProducts(),
  ])
  if (!order) notFound()

  const retailer = getRetailer(retailers, order.retailerId)

  return (
    <>
      <SiteHeader title={`Order ${order.orderNumber}`} />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-3 lg:px-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{retailer?.name} · {order.orderNumber}</CardTitle>
                      <CardDescription>
                        Placed {formatDate(order.orderDate)} · Total {formatCurrency(order.total)}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <OrderStatusBadge status={order.status} />
                      <ConfidenceBadge confidence={order.parseConfidence} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item (as parsed)</TableHead>
                        <TableHead>Matched product</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Unit price</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {order.items.map((item) => {
                        const matched = item.matchedProductId
                          ? getProduct(products, item.matchedProductId)
                          : undefined
                        return (
                          <TableRow key={item.id}>
                            <TableCell className="text-muted-foreground">{item.nameRaw}</TableCell>
                            <TableCell>
                              {matched ? (
                                <span className="font-medium">{matched.name}</span>
                              ) : (
                                <span className="text-destructive">Unmatched</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatCurrency(item.unitPrice)}</TableCell>
                            <TableCell className="text-right">
                              {!matched && <CreateInventoryLotButton itemName={item.nameRaw} />}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MailIcon className="size-4" />
                    Source email
                  </CardTitle>
                  <CardDescription>
                    Raw confirmation email captured for this order
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {order.rawEmail ? (
                    <pre className="max-h-96 overflow-auto rounded-lg border bg-muted/30 p-4 text-xs whitespace-pre-wrap text-muted-foreground">
                      {order.rawEmail}
                    </pre>
                  ) : (
                    <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
                      No source email on file — this order was seeded or entered manually rather than
                      parsed from an email.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
