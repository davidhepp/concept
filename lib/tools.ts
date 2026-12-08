import {
  LayoutDashboard,
  ListOrdered,
  Users,
  Settings,
  CircleDot,
  type LucideIcon,
} from "lucide-react";

export type ToolDefinition = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

// Register tools here to keep sidebar navigation in one place.
export const tools: ToolDefinition[] = [
  { id: "wheel", title: "Wheel", description: "Spin a custom wheel or choose from a voice channel.", href: "/wheel", icon: CircleDot },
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
export const platformNavigation = { title: "Platform settings", href: "/admin/settings", icon: Settings };
export const adminNavigations = [adminNavigation, platformNavigation];

export function isNavigationActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getWorkspaceTitle(pathname: string) {
  if (isNavigationActive(pathname, "/admin")) return adminNavigations.find((item) => isNavigationActive(pathname,item.href))?.title ?? "Administration";
  return (
    tools.find((tool) => isNavigationActive(pathname, tool.href))?.title ??
    overviewNavigation.title
  );
}
