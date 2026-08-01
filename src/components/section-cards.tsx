import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PackageIcon, TrendingUpIcon, AlertTriangleIcon, DollarSignIcon } from "lucide-react"
import { formatCurrency } from "@/lib/format"

export function SectionCards({
  inventoryValue,
  unitsOnHand,
  totalProfit,
  needsReviewCount,
}: {
  inventoryValue: number
  unitsOnHand: number
  totalProfit: number
  needsReviewCount: number
}) {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Inventory value on hand</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(inventoryValue)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <PackageIcon />
              {unitsOnHand} units
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">At cost, across all locations</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Profit to date</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(totalProfit)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="border-transparent bg-primary/10 text-primary">
              <TrendingUpIcon />
              Realized
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Revenue minus cost and fees</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Units on hand</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {unitsOnHand}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <DollarSignIcon />
              Avg cost
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Across every retailer and location</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Orders needing review</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {needsReviewCount}
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className={
                needsReviewCount > 0
                  ? "border-transparent bg-destructive/10 text-destructive"
                  : "border-transparent bg-primary/10 text-primary"
              }
            >
              <AlertTriangleIcon />
              {needsReviewCount > 0 ? "Action needed" : "All clear"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Parsed emails with low confidence</div>
        </CardFooter>
      </Card>
    </div>
  )
}
