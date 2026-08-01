"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { products, productCategoryEnum } from "@/db/schema"

type Category = (typeof productCategoryEnum.enumValues)[number]

function parseProductFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const category = String(formData.get("category") ?? "")
  const setName = String(formData.get("setName") ?? "").trim()
  const sku = String(formData.get("sku") ?? "").trim()

  if (!name || !setName) {
    throw new Error("Name and set are required")
  }
  if (!productCategoryEnum.enumValues.includes(category as Category)) {
    throw new Error("Invalid category")
  }

  return { name, category: category as Category, setName, sku: sku || null }
}

function revalidateProductPaths() {
  revalidatePath("/products")
  revalidatePath("/inventory")
}

export async function createProduct(formData: FormData) {
  await db.insert(products).values(parseProductFields(formData))
  revalidateProductPaths()
}

export async function updateProduct(productId: string, formData: FormData) {
  await db.update(products).set(parseProductFields(formData)).where(eq(products.id, productId))
  revalidateProductPaths()
}
