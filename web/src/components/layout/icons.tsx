"use client";

import * as Lucide from "lucide-react";

export type IconName =
  | "Users"
  | "ShieldCheck"
  | "List"
  | "ClipboardList"
  | "MapPin"
  | "Server"
  | "LayoutDashboard"
  | "Map"
  | "Building2"
  | "CalendarCheck"
  | "ClipboardCheck"
  | "TriangleAlert"
  | "ChartColumn"
  | "UserCog"
  | "LogOut"
  | "Search"
  | "Settings"
  | "Bell"
  | "Eye"
  | "EyeOff"
  | "AlertCircle"
  | "LogIn"
  | "User";

const ICONS: Record<IconName, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Users: Lucide.Users,
  ShieldCheck: Lucide.ShieldCheck,
  List: Lucide.List,
  ClipboardList: Lucide.ClipboardList,
  MapPin: Lucide.MapPin,
  Server: Lucide.Server,
  LayoutDashboard: Lucide.LayoutDashboard,
  Map: Lucide.Map,
  Building2: Lucide.Building2,
  CalendarCheck: Lucide.CalendarCheck,
  ClipboardCheck: Lucide.ClipboardCheck,
  TriangleAlert: Lucide.TriangleAlert,
  ChartColumn: Lucide.ChartColumn,
  UserCog: Lucide.UserCog,
  LogOut: Lucide.LogOut,
  Search: Lucide.Search,
  Settings: Lucide.Settings,
  Bell: Lucide.Bell,
  Eye: Lucide.Eye,
  EyeOff: Lucide.EyeOff,
  AlertCircle: Lucide.AlertCircle,
  LogIn: Lucide.LogIn,
  User: Lucide.User,
} as Record<IconName, React.ComponentType<React.SVGProps<SVGSVGElement>>>;

export function Icon({ name, ...props }: { name: IconName } & React.SVGProps<SVGSVGElement>) {
  const Comp = ICONS[name];
  if (!Comp) return null;
  return <Comp {...props} />;
}
