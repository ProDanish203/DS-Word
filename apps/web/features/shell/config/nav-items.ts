import type { LucideIcon } from "lucide-react";
import { Bell, FileText, Inbox, LayoutDashboard, Trash2 } from "lucide-react";

export type ShellNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const SHELL_NAV_ITEMS: ShellNavItem[] = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "My documents", href: "/documents", icon: FileText },
  { title: "Invite requests", href: "/invites", icon: Inbox },
  { title: "Trash", href: "/trash", icon: Trash2 },
  { title: "Notifications", href: "/notifications", icon: Bell },
];
