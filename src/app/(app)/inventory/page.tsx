import { SiteHeader } from "@/components/site-header"
import { InventoryTable } from "@/components/inventory-table"
import { getInventoryLots, getProducts, getRetailers, getLocations } from "@/lib/queries"

export default async function InventoryPage() {
  const [lots, products, retailers, locations] = await Promise.all([
    getInventoryLots(),
    getProducts(),
    getRetailers(),
    getLocations(),
  ])

  return (
    <>
      <SiteHeader title="Inventory" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <InventoryTable lots={lots} products={products} retailers={retailers} locations={locations} />
          </div>
        </div>
      </div>
    </>
  )
}
