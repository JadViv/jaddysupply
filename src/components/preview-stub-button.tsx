"use client"

import { toast } from "sonner"
import { PlusIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function PreviewStubButton({
  label,
  description,
  icon: Icon = PlusIcon,
  size = "sm",
}: {
  label: string
  description: string
  icon?: LucideIcon
  size?: "sm" | "default"
}) {
  return (
    <Button
      size={size}
      onClick={() => toast.success("Preview only", { description })}
    >
      <Icon />
      {label}
    </Button>
  )
}
