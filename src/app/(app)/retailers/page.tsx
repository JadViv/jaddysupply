import { StoreIcon, MailIcon, PlusIcon, PencilIcon } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { AddRetailerDialog } from "@/components/add-retailer-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import { profitByRetailer } from "@/lib/domain"
import { getRetailers, getInventoryLots, getSales } from "@/lib/queries"

export default async function RetailersPage() {
  const [retailers, inventoryLots, sales] = await Promise.all([
    getRetailers(),
    getInventoryLots(),
    getSales(),
  ])
  const profit = new Map(profitByRetailer(retailers, inventoryLots, sales).map((p) => [p.retailer, p.profit]))

  return (
    <>
      <SiteHeader title="Retailers" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="flex items-center justify-end px-4 lg:px-6">
              <AddRetailerDialog>
                <Button size="sm">
                  <PlusIcon />
                  Add retailer
                </Button>
              </AddRetailerDialog>
            </div>
            <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
              {retailers.map((retailer) => {
                const units = inventoryLots
                  .filter((l) => l.retailerId === retailer.id)
                  .reduce((sum, l) => sum + l.quantityOnHand, 0)
                return (
                  <Card key={retailer.id}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <StoreIcon className="size-4 text-muted-foreground" />
                        <CardTitle className="text-base">{retailer.name}</CardTitle>
                      </div>
                      <CardDescription className="flex items-center gap-1">
                        <MailIcon className="size-3" />
                        {retailer.senderDomains.join(", ") || "No sender domains set"}
                      </CardDescription>
                      <CardAction>
                        <AddRetailerDialog retailer={retailer}>
                          <Button variant="ghost" size="icon" className="size-8">
                            <PencilIcon />
                            <span className="sr-only">Edit retailer</span>
                          </Button>
                        </AddRetailerDialog>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between text-sm">
                      <div>
                        <div className="text-muted-foreground">Units held</div>
                        <div className="font-medium tabular-nums">{units}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-muted-foreground">Profit to date</div>
                        <div className="font-medium tabular-nums">
                          {formatCurrency(profit.get(retailer.name) ?? 0)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
