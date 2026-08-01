import type { ParsedMail } from "mailparser"
import type { OrderStatus, ParseConfidence } from "@/lib/domain"

export type ParsedOrderItem = {
  nameRaw: string
  quantity: number
  unitPrice: number
}

export type ParsedOrder = {
  orderNumber: string
  status: OrderStatus
  orderDate: string // "YYYY-MM-DD"
  total: number
  items: ParsedOrderItem[]
  confidence: ParseConfidence
}

/**
 * One parser per retailer. `matches` narrows *within* a retailer's mail
 * (order confirmation vs. a shipping update or marketing email); routing a
 * message to the right retailer's parser in the first place happens by
 * sender domain, before this is ever called.
 */
export interface RetailerEmailParser {
  retailerSlug: string
  matches(email: ParsedMail): boolean
  parse(email: ParsedMail): ParsedOrder | null
}

export function emailText(email: ParsedMail): string {
  return email.text ?? (typeof email.html === "string" ? stripHtml(email.html) : "")
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
}

/** First match of `pattern` in `text`, or undefined. */
export function firstMatch(text: string, pattern: RegExp): string | undefined {
  return text.match(pattern)?.[1]?.trim()
}

/** Parses a "$1,234.56" style string to a number, or undefined if unparseable. */
export function parseMoney(value: string | undefined): number | undefined {
  if (!value) return undefined
  const cleaned = value.replace(/[^0-9.]/g, "")
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : undefined
}
