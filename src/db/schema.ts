import {
  pgTable,
  text,
  integer,
  numeric,
  date,
  timestamp,
  pgEnum,
  boolean,
  index,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID())

export const productCategoryEnum = pgEnum("product_category", [
  "Booster Box",
  "Elite Trainer Box",
  "Booster Bundle",
  "Tin",
  "Single Card",
  "Blister Pack",
])

export const inventoryStatusEnum = pgEnum("inventory_status", [
  "in_stock",
  "low_stock",
  "sold_out",
])

export const orderStatusEnum = pgEnum("order_status", [
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
])

export const parseConfidenceEnum = pgEnum("parse_confidence", [
  "high",
  "medium",
  "needs_review",
])

export const retailers = pgTable("retailers", {
  id: id(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  senderDomains: text("sender_domains").array().notNull().default([]),
})

export const locations = pgTable("locations", {
  id: id(),
  name: text("name").notNull(),
})

export const products = pgTable("products", {
  id: id(),
  name: text("name").notNull(),
  category: productCategoryEnum("category").notNull(),
  setName: text("set_name").notNull(),
  sku: text("sku"),
})

export const orders = pgTable("orders", {
  id: id(),
  retailerId: text("retailer_id")
    .notNull()
    .references(() => retailers.id, { onDelete: "cascade" }),
  orderNumber: text("order_number").notNull(),
  status: orderStatusEnum("status").notNull().default("confirmed"),
  orderDate: date("order_date").notNull(),
  total: numeric("total", { precision: 10, scale: 2, mode: "number" }).notNull(),
  rawEmail: text("raw_email"),
  parseConfidence: parseConfidenceEnum("parse_confidence").notNull().default("high"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const orderItems = pgTable("order_items", {
  id: id(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  nameRaw: text("name_raw").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2, mode: "number" }).notNull(),
  matchedProductId: text("matched_product_id").references(() => products.id, {
    onDelete: "set null",
  }),
})

export const inventoryLots = pgTable("inventory_lots", {
  id: id(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "restrict" }),
  retailerId: text("retailer_id")
    .notNull()
    .references(() => retailers.id, { onDelete: "restrict" }),
  locationId: text("location_id")
    .notNull()
    .references(() => locations.id, { onDelete: "restrict" }),
  quantityOnHand: integer("quantity_on_hand").notNull(),
  quantityInitial: integer("quantity_initial").notNull(),
  costPerUnit: numeric("cost_per_unit", { precision: 10, scale: 2, mode: "number" }).notNull(),
  targetResalePrice: numeric("target_resale_price", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
  acquiredDate: date("acquired_date").notNull(),
  sourceOrderId: text("source_order_id").references(() => orders.id, { onDelete: "set null" }),
  status: inventoryStatusEnum("status").notNull().default("in_stock"),
})

export const sales = pgTable("sales", {
  id: id(),
  lotId: text("lot_id")
    .notNull()
    .references(() => inventoryLots.id, { onDelete: "restrict" }),
  quantity: integer("quantity").notNull(),
  pricePerUnit: numeric("price_per_unit", { precision: 10, scale: 2, mode: "number" }).notNull(),
  saleDate: date("sale_date").notNull(),
  platform: text("platform").notNull(),
  fees: numeric("fees", { precision: 10, scale: 2, mode: "number" }).notNull().default(0),
})

export const emailScanState = pgTable("email_scan_state", {
  id: id(),
  retailerId: text("retailer_id")
    .notNull()
    .references(() => retailers.id, { onDelete: "cascade" })
    .unique(),
  lastUid: integer("last_uid"),
  lastScannedAt: timestamp("last_scanned_at"),
})

export const retailersRelations = relations(retailers, ({ many }) => ({
  inventoryLots: many(inventoryLots),
  orders: many(orders),
}))

export const productsRelations = relations(products, ({ many }) => ({
  inventoryLots: many(inventoryLots),
}))

export const locationsRelations = relations(locations, ({ many }) => ({
  inventoryLots: many(inventoryLots),
}))

export const ordersRelations = relations(orders, ({ one, many }) => ({
  retailer: one(retailers, { fields: [orders.retailerId], references: [retailers.id] }),
  items: many(orderItems),
}))

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  matchedProduct: one(products, {
    fields: [orderItems.matchedProductId],
    references: [products.id],
  }),
}))

export const inventoryLotsRelations = relations(inventoryLots, ({ one, many }) => ({
  product: one(products, { fields: [inventoryLots.productId], references: [products.id] }),
  retailer: one(retailers, { fields: [inventoryLots.retailerId], references: [retailers.id] }),
  location: one(locations, { fields: [inventoryLots.locationId], references: [locations.id] }),
  sourceOrder: one(orders, { fields: [inventoryLots.sourceOrderId], references: [orders.id] }),
  sales: many(sales),
}))

export const salesRelations = relations(sales, ({ one }) => ({
  lot: one(inventoryLots, { fields: [sales.lotId], references: [inventoryLots.id] }),
}))

// --- better-auth tables (generated via `npx @better-auth/cli generate`) ---

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)]
)

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}))

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}))

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}))
