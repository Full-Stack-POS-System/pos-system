import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Warehouse,
  ClipboardList,
  Truck,
  ShoppingBag,
  UserCog,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
}

const ALL: Role[] = ["ADMIN", "MANAGER", "STAFF", "CASHIER"];
const MGMT: Role[] = ["ADMIN", "MANAGER"];

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: MGMT },
  { label: "POS", href: "/pos", icon: ShoppingCart, roles: ALL },
  { label: "Products", href: "/products", icon: Package, roles: MGMT },
  { label: "Categories", href: "/categories", icon: Tags, roles: MGMT },
  { label: "Inventory", href: "/inventory", icon: Warehouse, roles: MGMT },
  { label: "Orders", href: "/orders", icon: ClipboardList, roles: ALL },
  { label: "Suppliers", href: "/suppliers", icon: Truck, roles: MGMT },
  { label: "Purchases", href: "/purchases", icon: ShoppingBag, roles: MGMT },
  { label: "Employees", href: "/employees", icon: UserCog, roles: ["ADMIN"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: MGMT },
  { label: "Settings", href: "/settings", icon: Settings, roles: MGMT },
];
