"use client"

import { useMemo, useState } from "react"
import { SearchIcon, PlusIcon, PencilIcon } from "lucide-react"

import { InventoryStatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  type InventoryLot,
  type Product,
  type Retailer,
  type Location,
  potentialProfit,
} from "@/lib/domain"
import { AddInventoryLotDialog } from "@/components/add-inventory-lot-dialog"

const statusLabels: Record<string, string> = {
  all: "All statuses",
  in_stock: "In stock",
  low_stock: "Low stock",
  sold_out: "Sold out",
}

export function InventoryTable({
  lots,
  products,
  retailers,
  locations,
}: {
  lots: InventoryLot[]
  products: Product[]
  retailers: Retailer[]
  locations: Location[]
}) {
  const [search, setSearch] = useState("")
  const [retailerId, setRetailerId] = useState<string>("all")
  const [locationId, setLocationId] = useState<string>("all")
  const [status, setStatus] = useState<string>("all")

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const retailerMap = useMemo(() => new Map(retailers.map((r) => [r.id, r])), [retailers])
  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations])

  const filtered = lots.filter((lot) => {
    const product = productMap.get(lot.productId)
    const matchesSearch =
      !search || product?.name.toLowerCase().includes(search.toLowerCase())
    const matchesRetailer = retailerId === "all" || lot.retailerId === retailerId
    const matchesLocation = locationId === "all" || lot.locationId === locationId
    const matchesStatus = status === "all" || lot.status === status
    return matchesSearch && matchesRetailer && matchesLocation && matchesStatus
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={retailerId} onValueChange={(value) => setRetailerId(value ?? "all")}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue>
                {(value: string) =>
                  value === "all" ? "All retailers" : retailerMap.get(value)?.name
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All retailers</SelectItem>
              {retailers.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={locationId} onValueChange={(value) => setLocationId(value ?? "all")}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue>
                {(value: string) =>
                  value === "all" ? "All locations" : locationMap.get(value)?.name
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue>{(value: string) => statusLabels[value] ?? value}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="in_stock">In stock</SelectItem>
              <SelectItem value="low_stock">Low stock</SelectItem>
              <SelectItem value="sold_out">Sold out</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <AddInventoryLotDialog products={products} retailers={retailers} locations={locations}>
          <Button size="sm">
            <PlusIcon />
            Add lot
          </Button>
        </AddInventoryLotDialog>
      </div>

      <div className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Retailer</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Qty on hand</TableHead>
                <TableHead className="text-right">Cost / unit</TableHead>
                <TableHead className="text-right">List price</TableHead>
                <TableHead className="text-right">Est. profit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Acquired</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                    No inventory matches these filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((lot) => {
                  const product = productMap.get(lot.productId)
                  const retailer = retailerMap.get(lot.retailerId)
                  const location = locationMap.get(lot.locationId)
                  const profit = potentialProfit(lot)
                  return (
                    <TableRow key={lot.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{product?.name}</span>
                          <span className="text-xs text-muted-foreground">{product?.category}</span>
                        </div>
                      </TableCell>
                      <TableCell>{retailer?.name}</TableCell>
                      <TableCell>{location?.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{lot.quantityOnHand}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(lot.costPerUnit)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(lot.targetResalePrice)}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        <Badge
                          variant="outline"
                          className={
                            profit >= 0
                              ? "border-transparent bg-primary/10 text-primary"
                              : "border-transparent bg-destructive/10 text-destructive"
                          }
                        >
                          {formatCurrency(profit)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <InventoryStatusBadge status={lot.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(lot.acquiredDate)}</TableCell>
                      <TableCell>
                        <AddInventoryLotDialog
                          products={products}
                          retailers={retailers}
                          locations={locations}
                          lot={lot}
                        >
                          <Button variant="ghost" size="icon" className="size-8">
                            <PencilIcon />
                            <span className="sr-only">Edit lot</span>
                          </Button>
                        </AddInventoryLotDialog>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
