"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { retailers } from "@/db/schema"

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

function parseSenderDomains(formData: FormData) {
  return String(formData.get("senderDomains") ?? "")
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean)
}

function revalidateRetailerPaths() {
  revalidatePath("/retailers")
  revalidatePath("/inventory")
  revalidatePath("/orders")
}

export async function createRetailer(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) {
    throw new Error("Name is required")
  }

  await db.insert(retailers).values({
    name,
    slug: slugify(name),
    senderDomains: parseSenderDomains(formData),
  })

  revalidateRetailerPaths()
}

export async function updateRetailer(retailerId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) {
    throw new Error("Name is required")
  }

  await db
    .update(retailers)
    .set({ name, senderDomains: parseSenderDomains(formData) })
    .where(eq(retailers.id, retailerId))

  revalidateRetailerPaths()
}
