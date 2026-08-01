CREATE TYPE "public"."inventory_status" AS ENUM('in_stock', 'low_stock', 'sold_out');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('confirmed', 'shipped', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."parse_confidence" AS ENUM('high', 'medium', 'needs_review');--> statement-breakpoint
CREATE TYPE "public"."product_category" AS ENUM('Booster Box', 'Elite Trainer Box', 'Booster Bundle', 'Tin', 'Single Card', 'Blister Pack');--> statement-breakpoint
CREATE TABLE "email_scan_state" (
	"id" text PRIMARY KEY NOT NULL,
	"retailer_id" text NOT NULL,
	"last_uid" integer,
	"last_scanned_at" timestamp,
	CONSTRAINT "email_scan_state_retailer_id_unique" UNIQUE("retailer_id")
);
--> statement-breakpoint
CREATE TABLE "inventory_lots" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"retailer_id" text NOT NULL,
	"location_id" text NOT NULL,
	"quantity_on_hand" integer NOT NULL,
	"quantity_initial" integer NOT NULL,
	"cost_per_unit" numeric(10, 2) NOT NULL,
	"target_resale_price" numeric(10, 2) NOT NULL,
	"acquired_date" date NOT NULL,
	"source_order_id" text,
	"status" "inventory_status" DEFAULT 'in_stock' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"name_raw" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" numeric(10, 2) NOT NULL,
	"matched_product_id" text
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"retailer_id" text NOT NULL,
	"order_number" text NOT NULL,
	"status" "order_status" DEFAULT 'confirmed' NOT NULL,
	"order_date" date NOT NULL,
	"total" numeric(10, 2) NOT NULL,
	"raw_email" text,
	"parse_confidence" "parse_confidence" DEFAULT 'high' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" "product_category" NOT NULL,
	"set_name" text NOT NULL,
	"sku" text
);
--> statement-breakpoint
CREATE TABLE "retailers" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"sender_domains" text[] DEFAULT '{}' NOT NULL,
	CONSTRAINT "retailers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "sales" (
	"id" text PRIMARY KEY NOT NULL,
	"lot_id" text NOT NULL,
	"quantity" integer NOT NULL,
	"price_per_unit" numeric(10, 2) NOT NULL,
	"sale_date" date NOT NULL,
	"platform" text NOT NULL,
	"fees" numeric(10, 2) DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "email_scan_state" ADD CONSTRAINT "email_scan_state_retailer_id_retailers_id_fk" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_retailer_id_retailers_id_fk" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_source_order_id_orders_id_fk" FOREIGN KEY ("source_order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_matched_product_id_products_id_fk" FOREIGN KEY ("matched_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_retailer_id_retailers_id_fk" FOREIGN KEY ("retailer_id") REFERENCES "public"."retailers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_lot_id_inventory_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."inventory_lots"("id") ON DELETE restrict ON UPDATE no action;