"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { sales, inventoryLots } from "@/db/schema"
import { computeInventoryStatus } from "@/lib/domain"

function parseSaleFields(formData: FormData) {
  const quantity = Number(formData.get("quantity"))
  const pricePerUnit = Number(formData.get("pricePerUnit"))
  const saleDate = String(formData.get("saleDate") ?? "")
  const platform = String(formData.get("platform") ?? "").trim()
  const fees = Number(formData.get("fees") || 0)

  if (!saleDate || !platform) {
    throw new Error("Missing required field")
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive number")
  }
  if (!Number.isFinite(pricePerUnit) || pricePerUnit < 0 || !Number.isFinite(fees) || fees < 0) {
    throw new Error("Price and fees must be non-negative numbers")
  }

  return { quantity, pricePerUnit, saleDate, platform, fees }
}

function revalidateSalePaths() {
  revalidatePath("/sales")
  revalidatePath("/inventory")
  revalidatePath("/")
  revalidatePath("/retailers")
  revalidatePath("/locations")
}

export async function createSale(formData: FormData) {
  const lotId = String(formData.get("lot") ?? "")
  const { quantity, pricePerUnit, saleDate, platform, fees } = parseSaleFields(formData)
  if (!lotId) {
    throw new Error("Missing required field")
  }

  const lot = await db.query.inventoryLots.findFirst({ where: (l, { eq }) => eq(l.id, lotId) })
  if (!lot) {
    throw new Error("Inventory lot not found")
  }
  if (quantity > lot.quantityOnHand) {
    throw new Error(`Only ${lot.quantityOnHand} units on hand for this lot`)
  }

  const remaining = lot.quantityOnHand - quantity

  await db.insert(sales).values({ lotId, quantity, pricePerUnit, saleDate, platform, fees })
  await db
    .update(inventoryLots)
    .set({ quantityOnHand: remaining, status: computeInventoryStatus(remaining, lot.quantityInitial) })
    .where(eq(inventoryLots.id, lotId))

  revalidateSalePaths()
}

export async function updateSale(saleId: string, formData: FormData) {
  const { quantity, pricePerUnit, saleDate, platform, fees } = parseSaleFields(formData)

  const existingSale = await db.query.sales.findFirst({ where: (s, { eq }) => eq(s.id, saleId) })
  if (!existingSale) {
    throw new Error("Sale not found")
  }
  const lot = await db.query.inventoryLots.findFirst({
    where: (l, { eq }) => eq(l.id, existingSale.lotId),
  })
  if (!lot) {
    throw new Error("Inventory lot not found")
  }

  // Put the old sale's quantity back before validating/applying the new one.
  const availableForEdit = lot.quantityOnHand + existingSale.quantity
  if (quantity > availableForEdit) {
    throw new Error(`Only ${availableForEdit} units available for this lot`)
  }
  const remaining = availableForEdit - quantity

  await db
    .update(sales)
    .set({ quantity, pricePerUnit, saleDate, platform, fees })
    .where(eq(sales.id, saleId))
  await db
    .update(inventoryLots)
    .set({ quantityOnHand: remaining, status: computeInventoryStatus(remaining, lot.quantityInitial) })
    .where(eq(inventoryLots.id, lot.id))

  revalidateSalePaths()
}
