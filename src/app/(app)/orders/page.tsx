import { SiteHeader } from "@/components/site-header"
import { OrdersTable } from "@/components/orders-table"
import { getOrders, getRetailers } from "@/lib/queries"

export default async function OrdersPage() {
  const [orders, retailers] = await Promise.all([getOrders(), getRetailers()])

  return (
    <>
      <SiteHeader title="Orders" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <OrdersTable orders={orders} retailers={retailers} />
          </div>
        </div>
      </div>
    </>
  )
}
