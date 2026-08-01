import { db } from "./index"
import {
  retailers,
  locations,
  products,
  orders,
  orderItems,
  inventoryLots,
  sales,
} from "./schema"

async function seed() {
  console.log("Seeding retailers, locations, products...")
  await db.insert(retailers).values([
    { id: "r-walmart", name: "Walmart", slug: "walmart", senderDomains: ["walmart.com"] },
    { id: "r-ebgames", name: "EB Games", slug: "eb-games", senderDomains: ["ebgames.ca"] },
    { id: "r-costco", name: "Costco", slug: "costco", senderDomains: ["costco.com"] },
    {
      id: "r-pokemoncenter",
      name: "Pokémon Center",
      slug: "pokemon-center",
      senderDomains: ["pokemoncenter.com"],
    },
  ])

  await db.insert(locations).values([
    { id: "l-house", name: "House" },
    { id: "l-storage", name: "Storage Unit" },
    { id: "l-parents", name: "Parents' Place" },
  ])

  await db.insert(products).values([
    { id: "p-sv-twilight-masq-bb", name: "Twilight Masquerade Booster Box", category: "Booster Box", setName: "Twilight Masquerade" },
    { id: "p-sv-twilight-masq-etb", name: "Twilight Masquerade Elite Trainer Box", category: "Elite Trainer Box", setName: "Twilight Masquerade" },
    { id: "p-sv-surging-sparks-bb", name: "Surging Sparks Booster Box", category: "Booster Box", setName: "Surging Sparks" },
    { id: "p-sv-surging-sparks-etb", name: "Surging Sparks Elite Trainer Box", category: "Elite Trainer Box", setName: "Surging Sparks" },
    { id: "p-sv-prismatic-evo-bb", name: "Prismatic Evolutions Booster Box", category: "Booster Box", setName: "Prismatic Evolutions" },
    { id: "p-sv-prismatic-evo-etb", name: "Prismatic Evolutions Elite Trainer Box", category: "Elite Trainer Box", setName: "Prismatic Evolutions" },
    { id: "p-sv-journey-together-bundle", name: "Journey Together Booster Bundle", category: "Booster Bundle", setName: "Journey Together" },
    { id: "p-sv-stellar-crown-tin", name: "Stellar Crown Collector Tin", category: "Tin", setName: "Stellar Crown" },
    { id: "p-sv-paldean-fates-etb", name: "Paldean Fates Elite Trainer Box", category: "Elite Trainer Box", setName: "Paldean Fates" },
  ])

  console.log("Seeding orders + order items...")
  await db.insert(orders).values([
    { id: "ord-wm-1", retailerId: "r-walmart", orderNumber: "8149-2004-7712", status: "delivered", orderDate: "2026-06-08", total: 399.76, parseConfidence: "high" },
    { id: "ord-wm-2", retailerId: "r-walmart", orderNumber: "4471-9930-1183", status: "delivered", orderDate: "2026-04-25", total: 359.64, parseConfidence: "high" },
    { id: "ord-pc-1", retailerId: "r-pokemoncenter", orderNumber: "PC-55821094", status: "delivered", orderDate: "2026-05-30", total: 576.0, parseConfidence: "high" },
    { id: "ord-cs-1", retailerId: "r-costco", orderNumber: "C-7729014", status: "delivered", orderDate: "2026-05-18", total: 259.98, parseConfidence: "medium" },
    { id: "ord-eb-1", retailerId: "r-ebgames", orderNumber: "EB-330281", status: "delivered", orderDate: "2026-05-12", total: 274.95, parseConfidence: "medium" },
    { id: "ord-eb-2", retailerId: "r-ebgames", orderNumber: "EB-341207", status: "delivered", orderDate: "2026-07-16", total: 124.95, parseConfidence: "high" },
    { id: "ord-wm-3", retailerId: "r-walmart", orderNumber: "9902-1147-6634", status: "shipped", orderDate: "2026-07-27", total: 259.94, parseConfidence: "needs_review" },
    { id: "ord-cs-2", retailerId: "r-costco", orderNumber: "C-7801552", status: "confirmed", orderDate: "2026-07-29", total: 649.95, parseConfidence: "needs_review" },
  ])

  await db.insert(orderItems).values([
    { id: "oi-1", orderId: "ord-wm-1", nameRaw: "Pokemon TCG Prismatic Evolutions ETB", quantity: 8, unitPrice: 49.97, matchedProductId: "p-sv-prismatic-evo-etb" },
    { id: "oi-2", orderId: "ord-wm-2", nameRaw: "Pokemon TCG Twilight Masquerade Booster Box", quantity: 3, unitPrice: 119.88, matchedProductId: "p-sv-twilight-masq-bb" },
    { id: "oi-3", orderId: "ord-pc-1", nameRaw: "Prismatic Evolutions Booster Box", quantity: 4, unitPrice: 144.0, matchedProductId: "p-sv-prismatic-evo-bb" },
    { id: "oi-4", orderId: "ord-cs-1", nameRaw: "SURGING SPARKS BOOSTER BOX 2CT", quantity: 2, unitPrice: 129.99, matchedProductId: "p-sv-surging-sparks-bb" },
    { id: "oi-5", orderId: "ord-eb-1", nameRaw: "Surging Sparks Elite Trainer Box", quantity: 5, unitPrice: 54.99, matchedProductId: "p-sv-surging-sparks-etb" },
    { id: "oi-6", orderId: "ord-eb-2", nameRaw: "Stellar Crown Collector Tin", quantity: 5, unitPrice: 24.99, matchedProductId: "p-sv-stellar-crown-tin" },
    { id: "oi-7", orderId: "ord-wm-3", nameRaw: "Pokemon TCG Booster Bundle Journey Togethr", quantity: 2, unitPrice: 129.97, matchedProductId: null },
    { id: "oi-8", orderId: "ord-cs-2", nameRaw: "POKEMON TRADING CARD BUNDLE 5CT", quantity: 5, unitPrice: 129.99, matchedProductId: null },
  ])

  console.log("Seeding inventory lots...")
  await db.insert(inventoryLots).values([
    { id: "lot-1", productId: "p-sv-prismatic-evo-bb", retailerId: "r-pokemoncenter", locationId: "l-house", quantityOnHand: 3, quantityInitial: 4, costPerUnit: 144.0, targetResalePrice: 259.0, acquiredDate: "2026-06-02", sourceOrderId: "ord-pc-1", status: "in_stock" },
    { id: "lot-2", productId: "p-sv-prismatic-evo-etb", retailerId: "r-walmart", locationId: "l-house", quantityOnHand: 6, quantityInitial: 8, costPerUnit: 49.97, targetResalePrice: 74.99, acquiredDate: "2026-06-10", sourceOrderId: "ord-wm-1", status: "in_stock" },
    { id: "lot-3", productId: "p-sv-surging-sparks-bb", retailerId: "r-costco", locationId: "l-storage", quantityOnHand: 2, quantityInitial: 2, costPerUnit: 129.99, targetResalePrice: 219.99, acquiredDate: "2026-05-20", sourceOrderId: "ord-cs-1", status: "in_stock" },
    { id: "lot-4", productId: "p-sv-surging-sparks-etb", retailerId: "r-ebgames", locationId: "l-house", quantityOnHand: 0, quantityInitial: 5, costPerUnit: 54.99, targetResalePrice: 84.99, acquiredDate: "2026-05-15", sourceOrderId: "ord-eb-1", status: "sold_out" },
    { id: "lot-5", productId: "p-sv-twilight-masq-bb", retailerId: "r-walmart", locationId: "l-parents", quantityOnHand: 1, quantityInitial: 3, costPerUnit: 119.88, targetResalePrice: 179.99, acquiredDate: "2026-04-28", sourceOrderId: "ord-wm-2", status: "low_stock" },
    { id: "lot-6", productId: "p-sv-journey-together-bundle", retailerId: "r-costco", locationId: "l-house", quantityOnHand: 4, quantityInitial: 6, costPerUnit: 32.99, targetResalePrice: 49.99, acquiredDate: "2026-07-05", sourceOrderId: null, status: "in_stock" },
    { id: "lot-7", productId: "p-sv-stellar-crown-tin", retailerId: "r-ebgames", locationId: "l-house", quantityOnHand: 5, quantityInitial: 5, costPerUnit: 24.99, targetResalePrice: 39.99, acquiredDate: "2026-07-18", sourceOrderId: "ord-eb-2", status: "in_stock" },
    { id: "lot-8", productId: "p-sv-paldean-fates-etb", retailerId: "r-pokemoncenter", locationId: "l-storage", quantityOnHand: 2, quantityInitial: 4, costPerUnit: 51.5, targetResalePrice: 79.99, acquiredDate: "2026-03-11", sourceOrderId: null, status: "in_stock" },
  ])

  console.log("Seeding sales...")
  await db.insert(sales).values([
    { id: "sale-1", lotId: "lot-1", quantity: 1, pricePerUnit: 259.0, saleDate: "2026-07-20", platform: "eBay", fees: 31.08 },
    { id: "sale-2", lotId: "lot-2", quantity: 2, pricePerUnit: 74.99, saleDate: "2026-07-22", platform: "Facebook Marketplace", fees: 0 },
    { id: "sale-3", lotId: "lot-4", quantity: 5, pricePerUnit: 84.99, saleDate: "2026-06-01", platform: "eBay", fees: 51.0 },
    { id: "sale-4", lotId: "lot-5", quantity: 2, pricePerUnit: 179.99, saleDate: "2026-07-10", platform: "Local pickup", fees: 0 },
    { id: "sale-5", lotId: "lot-8", quantity: 2, pricePerUnit: 79.99, saleDate: "2026-06-25", platform: "eBay", fees: 19.2 },
  ])

  console.log("Done.")
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
