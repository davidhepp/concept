import {
  LayoutDashboard,
  ListOrdered,
  Users,
  type LucideIcon,
} from "lucide-react";

export type ToolDefinition = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

// Register tools here so the sidebar and overview stay in sync.
export const tools: ToolDefinition[] = [
  {
    id: "tierlists",
    title: "Tierlists",
    description: "Create, rank, and share image-based tierlists.",
    href: "/tierlists",
    icon: ListOrdered,
  },
];

export const overviewNavigation = {
  title: "Overview",
  href: "/dashboard",
  icon: LayoutDashboard,
};

export const adminNavigation = {
  title: "User management",
  href: "/admin/users",
  icon: Users,
};

export function isNavigationActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getWorkspaceTitle(pathname: string) {
  if (isNavigationActive(pathname, "/admin")) return adminNavigation.title;
  return (
    tools.find((tool) => isNavigationActive(pathname, tool.href))?.title ??
    overviewNavigation.title
  );
}
