// Shared types + pure derived-metric helpers. These used to close over
// module-level mock arrays; now every helper takes its data explicitly so the
// same logic works whether the arrays came from mock data or a DB query.

export type Retailer = {
  id: string
  name: string
  slug: string
  senderDomains: string[]
}

export type Location = {
  id: string
  name: string
}

export type ProductCategory =
  | "Booster Box"
  | "Elite Trainer Box"
  | "Booster Bundle"
  | "Tin"
  | "Single Card"
  | "Blister Pack"

export type Product = {
  id: string
  name: string
  category: ProductCategory
  setName: string
  sku?: string | null
}

export type InventoryStatus = "in_stock" | "low_stock" | "sold_out"

export type InventoryLot = {
  id: string
  productId: string
  retailerId: string
  locationId: string
  quantityOnHand: number
  quantityInitial: number
  costPerUnit: number
  targetResalePrice: number
  acquiredDate: string
  sourceOrderId?: string | null
  status: InventoryStatus
}

export type Sale = {
  id: string
  lotId: string
  quantity: number
  pricePerUnit: number
  saleDate: string
  platform: string
  fees: number
}

export type OrderStatus = "confirmed" | "shipped" | "delivered" | "cancelled"

export type OrderItem = {
  id: string
  nameRaw: string
  quantity: number
  unitPrice: number
  matchedProductId?: string | null
}

export type ParseConfidence = "high" | "medium" | "needs_review"

export type Order = {
  id: string
  retailerId: string
  orderNumber: string
  status: OrderStatus
  orderDate: string
  total: number
  rawEmail?: string | null
  parseConfidence: ParseConfidence
  items: OrderItem[]
}

export type EmailScanState = {
  id: string
  retailerId: string
  lastUid: number | null
  lastScannedAt: Date | null
}

// --- Lookups -----------------------------------------------------------

export function getRetailer(retailers: Retailer[], id: string) {
  return retailers.find((r) => r.id === id)
}

export function getLocation(locations: Location[], id: string) {
  return locations.find((l) => l.id === id)
}

export function getProduct(products: Product[], id: string) {
  return products.find((p) => p.id === id)
}

export function getLot(lots: InventoryLot[], id: string) {
  return lots.find((l) => l.id === id)
}

// --- Derived metrics -----------------------------------------------------

export function inventoryValue(lots: InventoryLot[]) {
  return lots.reduce((sum, lot) => sum + lot.quantityOnHand * lot.costPerUnit, 0)
}

export function unitsOnHand(lots: InventoryLot[]) {
  return lots.reduce((sum, lot) => sum + lot.quantityOnHand, 0)
}

export function potentialProfit(lot: InventoryLot) {
  return lot.quantityOnHand * (lot.targetResalePrice - lot.costPerUnit)
}

// Shared low-stock rule: used whenever a lot's quantity changes (new lot,
// sale, manual edit) so status stays consistent everywhere it's derived.
export function computeInventoryStatus(
  quantityOnHand: number,
  quantityInitial: number
): InventoryStatus {
  if (quantityOnHand <= 0) return "sold_out"
  const lowStockThreshold = Math.max(1, Math.round(quantityInitial * 0.25))
  return quantityOnHand <= lowStockThreshold ? "low_stock" : "in_stock"
}

export function saleProfit(sale: Sale, lots: InventoryLot[]) {
  const lot = getLot(lots, sale.lotId)
  const cost = lot ? lot.costPerUnit * sale.quantity : 0
  return sale.pricePerUnit * sale.quantity - cost - sale.fees
}

export function totalProfit(sales: Sale[], lots: InventoryLot[]) {
  return sales.reduce((sum, s) => sum + saleProfit(s, lots), 0)
}

export function totalRevenue(sales: Sale[]) {
  return sales.reduce((sum, s) => sum + s.pricePerUnit * s.quantity, 0)
}

export function ordersNeedingReview(orders: Order[]) {
  return orders.filter((o) => o.parseConfidence === "needs_review")
}

export function profitByRetailer(retailers: Retailer[], lots: InventoryLot[], sales: Sale[]) {
  return retailers.map((retailer) => {
    const lotsForRetailer = new Set(
      lots.filter((l) => l.retailerId === retailer.id).map((l) => l.id)
    )
    const profit = sales
      .filter((s) => lotsForRetailer.has(s.lotId))
      .reduce((sum, s) => sum + saleProfit(s, lots), 0)
    return { retailer: retailer.name, profit: Math.round(profit * 100) / 100 }
  })
}

export function profitOverTime(sales: Sale[], lots: InventoryLot[]) {
  const byMonth = new Map<string, number>()
  for (const sale of sales) {
    const month = sale.saleDate.slice(0, 7)
    byMonth.set(month, (byMonth.get(month) ?? 0) + saleProfit(sale, lots))
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, profit]) => ({ month, profit: Math.round(profit * 100) / 100 }))
}
