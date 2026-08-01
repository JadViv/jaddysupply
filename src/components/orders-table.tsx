"use client"

import Link from "next/link"
import { useState } from "react"
import { SearchIcon } from "lucide-react"

import { ConfidenceBadge, OrderStatusBadge } from "@/components/status-badge"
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
import type { Order, Retailer } from "@/lib/domain"

const statusLabels: Record<string, string> = {
  all: "All statuses",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

export function OrdersTable({ orders, retailers }: { orders: Order[]; retailers: Retailer[] }) {
  const [search, setSearch] = useState("")
  const [retailerId, setRetailerId] = useState("all")
  const [status, setStatus] = useState("all")

  const retailerMap = new Map(retailers.map((r) => [r.id, r]))

  const filtered = orders.filter((order) => {
    const matchesSearch = !search || order.orderNumber.toLowerCase().includes(search.toLowerCase())
    const matchesRetailer = retailerId === "all" || order.retailerId === retailerId
    const matchesStatus = status === "all" || order.status === status
    return matchesSearch && matchesRetailer && matchesStatus
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 px-4 sm:flex-row sm:items-center lg:px-6">
        <div className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search order number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={retailerId} onValueChange={(value) => setRetailerId(value ?? "all")}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue>
              {(value: string) => (value === "all" ? "All retailers" : retailerMap.get(value)?.name)}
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
        <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue>{(value: string) => statusLabels[value] ?? value}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Retailer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Match</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No orders match these filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link href={`/orders/${order.id}`} className="font-medium hover:underline">
                        {order.orderNumber}
                      </Link>
                    </TableCell>
                    <TableCell>{retailerMap.get(order.retailerId)?.name}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(order.orderDate)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(order.total)}</TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <ConfidenceBadge confidence={order.parseConfidence} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
