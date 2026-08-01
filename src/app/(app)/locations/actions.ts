"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { locations } from "@/db/schema"

function revalidateLocationPaths() {
  revalidatePath("/locations")
  revalidatePath("/inventory")
}

export async function createLocation(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) {
    throw new Error("Name is required")
  }

  await db.insert(locations).values({ name })
  revalidateLocationPaths()
}

export async function updateLocation(locationId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) {
    throw new Error("Name is required")
  }

  await db.update(locations).set({ name }).where(eq(locations.id, locationId))
  revalidateLocationPaths()
}
