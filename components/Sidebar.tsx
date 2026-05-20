"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Calculator,
  Boxes,
  ShoppingCart,
  Megaphone,
  FileText,
  Sparkles,
  QrCode,
  Settings,
  Sprout,
  Lock,
} from "lucide-react";
import clsx from "clsx";

type Item = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  locked?: boolean;
  badge?: string;
};

const liveItems: Item[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/calculator", label: "Cost Calculator", icon: Calculator },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/menu", label: "Public Menu", icon: QrCode },
  { href: "/settings", label: "Settings", icon: Settings },
];

const upcomingItems: Item[] = [];

function NavItem({ item, active }: { item: Item; active: boolean }) {
  const Icon = item.icon;
  if (item.locked) {
    return (
      <div
        className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-ink-400 cursor-not-allowed"
        title="Coming in next slice"
      >
        <Icon className="w-4 h-4" />
        <span className="flex-1">{item.label}</span>
        <Lock className="w-3 h-3" />
      </div>
    );
  }
  return (
    <Link
      href={item.href}
      className={clsx(
        "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition",
        active
          ? "bg-brand-50 text-brand-700"
          : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
      )}
    >
      <Icon className="w-4 h-4" />
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col border-r border-ink-100 bg-white h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-ink-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-500 text-white grid place-items-center shadow-soft">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-ink-900 leading-tight">MicroBiz</div>
            <div className="text-xs text-ink-500 leading-tight">Growth Lab</div>
          </div>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {liveItems.map((it) => {
          const active =
            pathname === it.href || pathname.startsWith(it.href + "/");
          return <NavItem key={it.href} item={it} active={active} />;
        })}
        {upcomingItems.length > 0 && (
          <>
            <div className="px-3 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Roadmap
            </div>
            {upcomingItems.map((it) => (
              <NavItem key={it.href} item={it} active={false} />
            ))}
          </>
        )}
      </nav>
      <div className="p-4 m-3 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
        <div className="text-xs uppercase tracking-wide opacity-80 font-semibold">
          Impact mode
        </div>
        <div className="text-sm font-semibold mt-1">
          Run your club like a startup.
        </div>
        <div className="text-xs opacity-90 mt-1">
          Track every order, every cost, and every lesson.
        </div>
      </div>
    </aside>
  );
}
