"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { inventoryLots } from "@/db/schema"
import { computeInventoryStatus } from "@/lib/domain"

function parseLotFields(formData: FormData) {
  const productId = String(formData.get("product") ?? "")
  const retailerId = String(formData.get("retailer") ?? "")
  const locationId = String(formData.get("location") ?? "")
  const quantity = Number(formData.get("quantity"))
  const cost = Number(formData.get("cost"))
  const listPrice = Number(formData.get("listPrice"))
  const acquiredDate = String(formData.get("acquiredDate") ?? "")

  if (!productId || !retailerId || !locationId || !acquiredDate) {
    throw new Error("Missing required field")
  }
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error("Quantity must be a non-negative number")
  }
  if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(listPrice) || listPrice < 0) {
    throw new Error("Cost and list price must be non-negative numbers")
  }

  return { productId, retailerId, locationId, quantity, cost, listPrice, acquiredDate }
}

function revalidateInventoryPaths() {
  revalidatePath("/inventory")
  revalidatePath("/products")
  revalidatePath("/retailers")
  revalidatePath("/locations")
  revalidatePath("/")
}

export async function createInventoryLot(formData: FormData) {
  const { productId, retailerId, locationId, quantity, cost, listPrice, acquiredDate } =
    parseLotFields(formData)
  if (quantity <= 0) {
    throw new Error("Quantity must be a positive number")
  }

  await db.insert(inventoryLots).values({
    productId,
    retailerId,
    locationId,
    quantityOnHand: quantity,
    quantityInitial: quantity,
    costPerUnit: cost,
    targetResalePrice: listPrice,
    acquiredDate,
    status: "in_stock",
  })

  revalidateInventoryPaths()
}

export async function updateInventoryLot(lotId: string, formData: FormData) {
  const { productId, retailerId, locationId, quantity, cost, listPrice, acquiredDate } =
    parseLotFields(formData)

  const existing = await db.query.inventoryLots.findFirst({
    where: (l, { eq }) => eq(l.id, lotId),
  })
  if (!existing) {
    throw new Error("Inventory lot not found")
  }

  const quantityInitial = Math.max(existing.quantityInitial, quantity)

  await db
    .update(inventoryLots)
    .set({
      productId,
      retailerId,
      locationId,
      quantityOnHand: quantity,
      quantityInitial,
      costPerUnit: cost,
      targetResalePrice: listPrice,
      acquiredDate,
      status: computeInventoryStatus(quantity, quantityInitial),
    })
    .where(eq(inventoryLots.id, lotId))

  revalidateInventoryPaths()
}
