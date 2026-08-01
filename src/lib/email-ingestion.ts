import { ImapFlow } from "imapflow"
import { simpleParser, type ParsedMail } from "mailparser"
import { eq } from "drizzle-orm"

import { db } from "@/db"
import { orders, orderItems, emailScanState } from "@/db/schema"
import { getParserForRetailer } from "@/lib/email-parsers"
import type { ParsedOrder } from "@/lib/email-parsers"
import type { ParseConfidence } from "@/lib/domain"

const CONFIDENCE_RANK: Record<ParseConfidence, number> = {
  needs_review: 0,
  medium: 1,
  high: 2,
}

export type IngestionSummary = {
  scanned: number
  matched: number
  ordersCreated: number
  ordersUpdated: number
  skipped: number
  errors: string[]
}

function senderDomain(email: ParsedMail): string | undefined {
  const address = email.from?.value?.[0]?.address
  return address?.split("@")[1]?.toLowerCase()
}

function findRetailerForSender(
  domain: string | undefined,
  retailers: { id: string; slug: string; senderDomains: string[] }[]
) {
  if (!domain) return undefined
  return retailers.find((r) => r.senderDomains.some((d) => domain === d.toLowerCase() || domain.endsWith(`.${d.toLowerCase()}`)))
}

async function upsertOrder(retailerId: string, parsed: ParsedOrder, rawEmail: string) {
  const existing = await db.query.orders.findFirst({
    where: (o, { eq: eqOp, and: andOp }) =>
      andOp(eqOp(o.retailerId, retailerId), eqOp(o.orderNumber, parsed.orderNumber)),
  })

  if (!existing) {
    const [created] = await db
      .insert(orders)
      .values({
        retailerId,
        orderNumber: parsed.orderNumber,
        status: parsed.status,
        orderDate: parsed.orderDate,
        total: parsed.total,
        rawEmail,
        parseConfidence: parsed.confidence,
      })
      .returning({ id: orders.id })

    if (parsed.items.length > 0) {
      await db.insert(orderItems).values(
        parsed.items.map((item) => ({
          orderId: created.id,
          nameRaw: item.nameRaw,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))
      )
    }
    return "created" as const
  }

  // A follow-up email (e.g. "shipped") often carries less detail than the
  // original confirmation — never let a low-information email clobber good
  // data. Status always advances; total/items/confidence only improve.
  const keepBetterConfidence =
    CONFIDENCE_RANK[parsed.confidence] >= CONFIDENCE_RANK[existing.parseConfidence]
      ? parsed.confidence
      : existing.parseConfidence

  await db
    .update(orders)
    .set({
      status: parsed.status,
      total: parsed.total > 0 ? parsed.total : existing.total,
      rawEmail,
      parseConfidence: keepBetterConfidence,
    })
    .where(eq(orders.id, existing.id))

  if (parsed.items.length > 0) {
    await db.delete(orderItems).where(eq(orderItems.orderId, existing.id))
    await db.insert(orderItems).values(
      parsed.items.map((item) => ({
        orderId: existing.id,
        nameRaw: item.nameRaw,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      }))
    )
  }
  return "updated" as const
}

/**
 * Scans the configured iCloud mailbox for new mail since the last run,
 * routes each message to the retailer whose sender domain matches, parses
 * order confirmations/status updates, and upserts orders + items.
 */
export async function runEmailIngestion(): Promise<IngestionSummary> {
  const summary: IngestionSummary = {
    scanned: 0,
    matched: 0,
    ordersCreated: 0,
    ordersUpdated: 0,
    skipped: 0,
    errors: [],
  }

  const user = process.env.ICLOUD_IMAP_USER
  const pass = process.env.ICLOUD_IMAP_APP_PASSWORD
  if (!user || !pass) {
    throw new Error("ICLOUD_IMAP_USER / ICLOUD_IMAP_APP_PASSWORD are not configured")
  }

  const retailerRows = await db.query.retailers.findMany()
  const scanStates = await db.query.emailScanState.findMany()
  const lastUidByRetailer = new Map(scanStates.map((s) => [s.retailerId, s.lastUid ?? 0]))
  const trackedRetailers = retailerRows.filter((r) => getParserForRetailer(r.slug))

  if (trackedRetailers.length === 0) {
    return summary
  }

  const globalLastUid = Math.min(
    ...trackedRetailers.map((r) => lastUidByRetailer.get(r.id) ?? 0)
  )

  const client = new ImapFlow({
    host: "imap.mail.me.com",
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
  })

  let maxUidSeen = globalLastUid

  await client.connect()
  try {
    const lock = await client.getMailboxLock("INBOX")
    try {
      const range = `${globalLastUid + 1}:*`
      for await (const message of client.fetch(range, { source: true, uid: true })) {
        if (!message.source) continue
        summary.scanned += 1
        maxUidSeen = Math.max(maxUidSeen, message.uid)

        let parsedMail: ParsedMail
        try {
          parsedMail = await simpleParser(message.source)
        } catch (err) {
          summary.errors.push(`Failed to parse message UID ${message.uid}: ${String(err)}`)
          continue
        }

        const domain = senderDomain(parsedMail)
        const retailer = findRetailerForSender(domain, trackedRetailers)
        if (!retailer) {
          summary.skipped += 1
          continue
        }

        const parser = getParserForRetailer(retailer.slug)
        if (!parser || !parser.matches(parsedMail)) {
          summary.skipped += 1
          continue
        }

        const parsed = parser.parse(parsedMail)
        if (!parsed) {
          summary.skipped += 1
          continue
        }

        summary.matched += 1
        try {
          const rawEmail = parsedMail.text ?? String(parsedMail.html ?? "")
          const result = await upsertOrder(retailer.id, parsed, rawEmail)
          if (result === "created") summary.ordersCreated += 1
          else summary.ordersUpdated += 1
        } catch (err) {
          summary.errors.push(`Failed to save order ${parsed.orderNumber}: ${String(err)}`)
        }
      }
    } finally {
      lock.release()
    }
  } finally {
    await client.logout()
  }

  for (const retailer of trackedRetailers) {
    const current = lastUidByRetailer.get(retailer.id) ?? 0
    if (maxUidSeen <= current) continue

    const existingState = scanStates.find((s) => s.retailerId === retailer.id)
    if (existingState) {
      await db
        .update(emailScanState)
        .set({ lastUid: maxUidSeen, lastScannedAt: new Date() })
        .where(eq(emailScanState.retailerId, retailer.id))
    } else {
      await db
        .insert(emailScanState)
        .values({ retailerId: retailer.id, lastUid: maxUidSeen, lastScannedAt: new Date() })
    }
  }

  return summary
}
