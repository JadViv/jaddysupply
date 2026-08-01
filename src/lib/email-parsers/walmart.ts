import type { ParsedMail } from "mailparser"
import { emailText, type RetailerEmailParser } from "./types"
import { extractOrderNumber, extractTotal, extractItems, statusFromSubject, confidenceFor } from "./heuristics"

const ORDER_NUMBER_PATTERNS = [/Order\s*#\s*([\d-]{8,})/i, /Order\s*number[:\s]+([\d-]{8,})/i]

export const walmartParser: RetailerEmailParser = {
  retailerSlug: "walmart",
  matches(email: ParsedMail) {
    const subject = (email.subject ?? "").toLowerCase()
    return (
      subject.includes("order") ||
      subject.includes("shipped") ||
      subject.includes("delivered") ||
      subject.includes("confirmation")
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
