import { db } from "@/db"
import type {
  Retailer,
  Location,
  Product,
  InventoryLot,
  Sale,
  Order,
  EmailScanState,
} from "@/lib/domain"

export async function getRetailers(): Promise<Retailer[]> {
  return db.query.retailers.findMany({ orderBy: (r, { asc }) => asc(r.name) })
}

export async function getLocations(): Promise<Location[]> {
  return db.query.locations.findMany({ orderBy: (l, { asc }) => asc(l.name) })
}

export async function getProducts(): Promise<Product[]> {
  return db.query.products.findMany({ orderBy: (p, { asc }) => asc(p.name) })
}

export async function getInventoryLots(): Promise<InventoryLot[]> {
  return db.query.inventoryLots.findMany({
    orderBy: (l, { desc }) => desc(l.acquiredDate),
  })
}

export async function getSales(): Promise<Sale[]> {
  return db.query.sales.findMany({ orderBy: (s, { desc }) => desc(s.saleDate) })
}

export async function getOrders(): Promise<Order[]> {
  const rows = await db.query.orders.findMany({
    orderBy: (o, { desc }) => desc(o.orderDate),
    with: { items: true },
  })
  return rows
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return db.query.orders.findFirst({
    where: (o, { eq }) => eq(o.id, id),
    with: { items: true },
  })
}

export async function getEmailScanState(): Promise<EmailScanState[]> {
  return db.query.emailScanState.findMany()
}
