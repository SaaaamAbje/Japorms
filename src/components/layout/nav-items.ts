import { ChartNoAxesColumn, LayoutGrid, Settings, Shirt, ShoppingBag, Sparkles, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/wardrobe", label: "My Wardrobe", icon: Shirt },
  { href: "/to-buy", label: "To Buy", icon: ShoppingBag },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { href: "/settings", label: "Settings", icon: Settings },
];
