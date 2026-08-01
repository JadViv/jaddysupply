"use client"

import * as React from "react"
import Link from "next/link"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  LayoutDashboardIcon,
  PackageIcon,
  BoxesIcon,
  ClipboardListIcon,
  StoreIcon,
  MapPinIcon,
  ReceiptTextIcon,
  Settings2Icon,
  CircleHelpIcon,
} from "lucide-react"

const data = {
  navMain: [
    { title: "Dashboard", url: "/", icon: <LayoutDashboardIcon /> },
    { title: "Inventory", url: "/inventory", icon: <PackageIcon /> },
    { title: "Products", url: "/products", icon: <BoxesIcon /> },
    { title: "Orders", url: "/orders", icon: <ClipboardListIcon /> },
    { title: "Sales", url: "/sales", icon: <ReceiptTextIcon /> },
    { title: "Retailers", url: "/retailers", icon: <StoreIcon /> },
    { title: "Locations", url: "/locations", icon: <MapPinIcon /> },
  ],
  navSecondary: [
    { title: "Settings", url: "/settings", icon: <Settings2Icon /> },
    { title: "Help", url: "/settings#help", icon: <CircleHelpIcon /> },
  ],
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user?: { name: string; email: string; image?: string | null }
}) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<Link href="/" />}
            >
              <PackageIcon className="size-5!" />
              <span className="text-base font-semibold">JaddySupply</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: user?.name ?? "Unknown",
            email: user?.email ?? "",
            avatar: user?.image ?? "",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
