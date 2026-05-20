"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";
import {
  maxProducibleUnits,
  profitMargin,
} from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import {
  Card,
  EmptyState,
  PageHeader,
  Badge,
} from "@/components/ui";
import {
  Heart,
  Copy,
  Check,
  Share2,
  Sprout,
  Package,
  Printer,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import clsx from "clsx";

const subscribeNoop = () => () => {};

function CategoryLabel({ cat }: { cat: string }) {
  const map: Record<string, string> = {
    drink: "Drinks",
    food: "Food",
    handmade: "Handmade",
    merch: "Merch",
    service: "Service",
    other: "Other",
  };
  return <>{map[cat] ?? cat}</>;
}

export default function MenuPage() {
  const workspace = useStore((s) => s.workspace);
  const products = useStore((s) => s.products);
  const inventory = useStore((s) => s.inventory);

  // SSR-safe browser-only value (no setState-in-effect, no hydration mismatch)
  const shareUrl = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin + "/menu",
    () => ""
  );
  const [copied, setCopied] = useState(false);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  // Group by category
  const grouped = useMemo(() => {
    const map = new Map<string, typeof activeProducts>();
    for (const p of activeProducts) {
      const arr = map.get(p.category) ?? [];
      arr.push(p);
      map.set(p.category, arr);
    }
    return Array.from(map.entries());
  }, [activeProducts]);

  // Active campaign for donation banner
  const charity = useStore((s) =>
    s.campaigns.find((c) => c.donationPercent && c.isActive)
  );

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="pb-20 lg:pb-8">
      <div className="no-print">
        <PageHeader
          title="Public Menu"
          subtitle="A read-only, QR-friendly menu page. Print it, paste it on the booth, or share the link."
          action={
            <button onClick={() => window.print()} className="btn-secondary">
              <Printer className="w-4 h-4" /> Print menu
            </button>
          }
        />
      </div>

      {/* Branded header for the menu */}
      <Card className="bg-gradient-to-br from-brand-50 via-white to-amber-50 border-brand-200 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white grid place-items-center shadow-soft">
            <Sprout className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-wider text-brand-700 font-semibold">
              Booth menu
            </div>
            <h1 className="text-2xl font-extrabold text-ink-900 leading-tight">
              {workspace.name}
            </h1>
            {workspace.tagline && (
              <div className="text-sm text-ink-600 mt-0.5">
                {workspace.tagline}
              </div>
            )}
          </div>
        </div>

        {charity && charity.donationPercent ? (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 p-3">
            <Heart className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <div className="text-sm text-ink-800">
              <strong>{charity.donationPercent}% of profit</strong> from this
              menu is pledged to <strong>{charity.name}</strong>. Every
              purchase you make supports the cause.
            </div>
          </div>
        ) : null}
      </Card>

      {activeProducts.length === 0 ? (
        <EmptyState
          icon={<Package className="w-5 h-5" />}
          title="No products on the menu yet"
          description="Add a few products to your catalog to populate the public menu."
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([category, items]) => (
            <section key={category}>
              <h2 className="text-sm uppercase tracking-wider font-bold text-ink-700 mb-2 px-1">
                <CategoryLabel cat={category} />
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((p) => {
                  const { max, limitingMaterial } = maxProducibleUnits(
                    p,
                    inventory
                  );
                  // For products with stockQuantity > 0, treat that as on-hand
                  // ready inventory; otherwise rely on bottleneck max.
                  const ready = p.stockQuantity > 0 ? p.stockQuantity : max;
                  const soldOut = ready === 0;
                  const low = !soldOut && ready < 5;
                  const margin = profitMargin(p);

                  return (
                    <Card
                      key={p.id}
                      className={clsx(
                        "transition",
                        soldOut && "opacity-60"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {p.emoji && (
                              <span className="text-xl">{p.emoji}</span>
                            )}
                            <h3
                              className={clsx(
                                "font-semibold text-ink-900 truncate",
                                soldOut && "line-through"
                              )}
                            >
                              {p.name}
                            </h3>
                            {soldOut && <Badge tone="danger">Sold out</Badge>}
                            {low && !soldOut && (
                              <Badge tone="warning">Only {ready} left</Badge>
                            )}
                          </div>
                          {p.notes && (
                            <p className="text-sm text-ink-600 mt-1 line-clamp-2">
                              {p.notes}
                            </p>
                          )}
                          {limitingMaterial && !soldOut && margin > 0 && (
                            <div className="text-[11px] text-ink-400 mt-1 italic">
                              Hand-prepared · fresh today
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-extrabold text-brand-700 text-lg">
                            {formatCurrency(p.sellingPrice)}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Share section */}
      <section className="no-print mt-8">
        <h2 className="text-sm uppercase tracking-wider font-bold text-ink-700 mb-2 flex items-center gap-2">
          <Share2 className="w-4 h-4" /> Share this menu
        </h2>
        <Card className="bg-ink-900 text-white border-ink-900">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Real QR — only renders client-side once shareUrl resolves */}
            <div className="w-40 h-40 rounded-2xl bg-white grid place-items-center shrink-0 p-3">
              {shareUrl ? (
                <QRCodeSVG
                  value={shareUrl}
                  size={136}
                  level="M"
                  marginSize={0}
                  fgColor="#0f172a"
                />
              ) : (
                <div className="w-full h-full grid place-items-center text-[10px] text-ink-400">
                  Loading QR…
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs uppercase tracking-wider text-white/60 font-semibold">
                Share with customers
              </div>
              <div className="text-lg font-semibold mt-0.5">
                Show this QR or send the link
              </div>
              <p className="text-sm text-white/70 mt-1">
                Print this page and stick it on your booth, or have customers
                scan the QR to open the MicroBiz menu URL on their phone.
              </p>
              <p className="text-[11px] text-amber-300/90 mt-2">
                ⚠ Demo limitation: each visitor sees their own browser&apos;s
                workspace. For real pilots, print the menu instead of relying
                on customers scanning. Real shared menus arrive in Slice 4
                (auth + sync).
              </p>
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <div className="flex-1 min-w-[200px] bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm font-mono truncate">
                  {shareUrl || "—"}
                </div>
                <button
                  onClick={copyLink}
                  className="btn-primary !bg-white !text-ink-900 hover:!bg-white/90"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer for printed menu */}
      <footer className="text-center text-xs text-ink-500 pt-6 mt-6 border-t border-ink-100">
        {workspace.name} · Powered by MicroBiz Growth Lab
      </footer>
    </div>
  );
}
