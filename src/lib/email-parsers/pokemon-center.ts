import type { ParsedMail } from "mailparser"
import { emailText, type RetailerEmailParser } from "./types"
import { extractOrderNumber, extractTotal, extractItems, statusFromSubject, confidenceFor } from "./heuristics"

const ORDER_NUMBER_PATTERNS = [
  /Order\s*#[:\s]*(PC-?[\w-]{4,})/i,
  /Order\s*#[:\s]*([\w-]{6,})/i,
  /Order\s*number[:\s]+([\w-]{6,})/i,
]

export const pokemonCenterParser: RetailerEmailParser = {
  retailerSlug: "pokemon-center",
  matches(email: ParsedMail) {
    const subject = (email.subject ?? "").toLowerCase()
    return (
      subject.includes("order") || subject.includes("shipped") || subject.includes("delivered")
    )
  },
  parse(email: ParsedMail) {
    const text = emailText(email)
    const orderNumber = extractOrderNumber(text, ORDER_NUMBER_PATTERNS)
    if (!orderNumber) return null

    const total = extractTotal(text)
    const items = extractItems(text)

    return {
      orderNumber,
      status: statusFromSubject(email.subject ?? ""),
      orderDate: (email.date ?? new Date()).toISOString().slice(0, 10),
      total: total ?? 0,
      items,
      confidence: confidenceFor(total, items),
    }
  },
}
