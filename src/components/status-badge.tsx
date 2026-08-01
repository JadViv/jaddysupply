import {
  CheckCircle2Icon,
  TruckIcon,
  ClockIcon,
  XCircleIcon,
  AlertTriangleIcon,
  PackageCheckIcon,
  PackageXIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { OrderStatus, ParseConfidence, InventoryStatus } from "@/lib/domain"
import { cn } from "@/lib/utils"

const orderStatusMap: Record<OrderStatus, { label: string; icon: React.ElementType; className: string }> = {
  confirmed: { label: "Confirmed", icon: ClockIcon, className: "border-border text-foreground" },
  shipped: { label: "Shipped", icon: TruckIcon, className: "border-transparent bg-[var(--chart-3)]/15 text-[var(--chart-3)]" },
  delivered: { label: "Delivered", icon: CheckCircle2Icon, className: "border-transparent bg-primary/10 text-primary" },
  cancelled: { label: "Cancelled", icon: XCircleIcon, className: "border-transparent bg-destructive/10 text-destructive" },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, icon: Icon, className } = orderStatusMap[status]
  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      <Icon />
      {label}
    </Badge>
  )
}

const confidenceMap: Record<ParseConfidence, { label: string; icon: React.ElementType; className: string }> = {
  high: { label: "Matched", icon: CheckCircle2Icon, className: "border-transparent bg-primary/10 text-primary" },
  medium: { label: "Low confidence", icon: AlertTriangleIcon, className: "border-transparent bg-[var(--chart-3)]/15 text-[var(--chart-3)]" },
  needs_review: { label: "Needs review", icon: AlertTriangleIcon, className: "border-transparent bg-destructive/10 text-destructive" },
}

export function ConfidenceBadge({ confidence }: { confidence: ParseConfidence }) {
  const { label, icon: Icon, className } = confidenceMap[confidence]
  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      <Icon />
      {label}
    </Badge>
  )
}

const inventoryStatusMap: Record<InventoryStatus, { label: string; icon: React.ElementType; className: string }> = {
  in_stock: { label: "In stock", icon: PackageCheckIcon, className: "border-transparent bg-primary/10 text-primary" },
  low_stock: { label: "Low stock", icon: AlertTriangleIcon, className: "border-transparent bg-[var(--chart-3)]/15 text-[var(--chart-3)]" },
  sold_out: { label: "Sold out", icon: PackageXIcon, className: "border-transparent bg-muted text-muted-foreground" },
}

export function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  const { label, icon: Icon, className } = inventoryStatusMap[status]
  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      <Icon />
      {label}
    </Badge>
  )
}
