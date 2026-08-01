import { MapPinIcon, PlusIcon, PencilIcon } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { AddLocationDialog } from "@/components/add-location-dialog"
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
import { getLocations, getInventoryLots } from "@/lib/queries"

export default async function LocationsPage() {
  const [locations, inventoryLots] = await Promise.all([getLocations(), getInventoryLots()])

  return (
    <>
      <SiteHeader title="Locations" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="flex items-center justify-end px-4 lg:px-6">
              <AddLocationDialog>
                <Button size="sm">
                  <PlusIcon />
                  Add location
                </Button>
              </AddLocationDialog>
            </div>
            <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3 lg:px-6">
              {locations.map((location) => {
                const lots = inventoryLots.filter((l) => l.locationId === location.id)
                const units = lots.reduce((sum, l) => sum + l.quantityOnHand, 0)
                const value = lots.reduce((sum, l) => sum + l.quantityOnHand * l.costPerUnit, 0)
                return (
                  <Card key={location.id}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <MapPinIcon className="size-4 text-muted-foreground" />
                        <CardTitle className="text-base">{location.name}</CardTitle>
                      </div>
                      <CardDescription>{units} units on hand</CardDescription>
                      <CardAction>
                        <AddLocationDialog location={location}>
                          <Button variant="ghost" size="icon" className="size-8">
                            <PencilIcon />
                            <span className="sr-only">Edit location</span>
                          </Button>
                        </AddLocationDialog>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <div className="text-muted-foreground">Value at cost</div>
                      <div className="font-medium tabular-nums">{formatCurrency(value)}</div>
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
