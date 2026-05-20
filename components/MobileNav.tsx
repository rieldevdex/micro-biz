"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";

const items = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard, locked: false },
  { href: "/products", label: "Products", icon: Package, locked: false },
  { href: "/orders", label: "Orders", icon: ShoppingCart, locked: false },
  { href: "/inventory", label: "Stock", icon: Boxes, locked: false },
  { href: "/insights", label: "Insights", icon: Sparkles, locked: false },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-ink-100 shadow-pop">
      <div className="grid grid-cols-5">
        {items.map((it) => {
          const active = pathname.startsWith(it.href);
          const Icon = it.icon;
          if (it.locked) {
            return (
              <div
                key={it.href}
                className="flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-ink-300"
              >
                <Icon className="w-5 h-5" />
                {it.label}
              </div>
            );
          }
          return (
            <Link
              key={it.href}
              href={it.href}
              className={clsx(
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium",
                active ? "text-brand-600" : "text-ink-500"
              )}
            >
              <Icon className="w-5 h-5" />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
