"use server"

import { revalidatePath } from "next/cache"
import { runEmailIngestion, type IngestionSummary } from "@/lib/email-ingestion"

export async function syncEmailNow(): Promise<IngestionSummary> {
  const summary = await runEmailIngestion()

  revalidatePath("/settings")
  revalidatePath("/orders")
  revalidatePath("/")

  return summary
}
