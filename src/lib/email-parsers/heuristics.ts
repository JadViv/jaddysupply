import { firstMatch, parseMoney, type ParsedOrderItem } from "./types"

/** Tries each pattern in order, returns the first that finds an order number. */
export function extractOrderNumber(text: string, patterns: RegExp[]): string | undefined {
  for (const pattern of patterns) {
    const match = firstMatch(text, pattern)
    if (match) return match
  }
  return undefined
}

export function extractTotal(text: string): number | undefined {
  const raw =
    firstMatch(text, /Order\s*total[:\s]+\$?([\d,]+\.\d{2})/i) ??
    firstMatch(text, /Grand\s*total[:\s]+\$?([\d,]+\.\d{2})/i) ??
    firstMatch(text, /Total[:\s]+\$?([\d,]+\.\d{2})/i)
  return parseMoney(raw)
}

// Plain-text item lines typically look like:
//   Pokemon TCG Prismatic Evolutions ETB   Qty: 8   $49.97
//   Prismatic Evolutions Booster Box   x4   $144.00
export function extractItems(text: string): ParsedOrderItem[] {
  const items: ParsedOrderItem[] = []
  const patterns = [
    /^(.{8,80}?)\s+Qty[:\s]+(\d+)\s+\$?([\d,]+\.\d{2})\s*$/gim,
    /^(.{8,80}?)\s+x\s*(\d+)\s+\$?([\d,]+\.\d{2})\s*$/gim,
  ]
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const [, name, qty, price] = match
      const unitPrice = parseMoney(price)
      const quantity = Number(qty)
      if (name && Number.isFinite(quantity) && unitPrice !== undefined) {
        items.push({ nameRaw: name.trim(), quantity, unitPrice })
      }
    }
    if (items.length > 0) break
  }
  return items
}

export function statusFromSubject(subject: string): "confirmed" | "shipped" | "delivered" | "cancelled" {
  const s = subject.toLowerCase()
  if (s.includes("delivered")) return "delivered"
  if (s.includes("shipped") || s.includes("on its way") || s.includes("tracking")) return "shipped"
  if (s.includes("cancel")) return "cancelled"
  return "confirmed"
}

export function confidenceFor(total: number | undefined, items: ParsedOrderItem[]) {
  if (total !== undefined && items.length > 0) return "high" as const
  if (total !== undefined || items.length > 0) return "medium" as const
  return "needs_review" as const
}
