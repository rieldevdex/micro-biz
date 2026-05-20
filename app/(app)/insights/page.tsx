"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { generateInsights } from "@/lib/insights";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import {
  Sparkles,
  TrendingUp,
  Boxes,
  ShoppingCart,
  Heart,
  ListChecks,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Info,
  ChevronRight,
} from "lucide-react";
import type { BusinessInsight, InsightCategory } from "@/lib/types";

type CategoryMeta = {
  id: InsightCategory;
  title: string;
  description: string;
  icon: React.ReactNode;
  tone: string; // tailwind color class for accent
};

const CATEGORIES: CategoryMeta[] = [
  {
    id: "profitability",
    title: "Profitability",
    description: "How healthy your margins are and where money leaks out.",
    icon: <TrendingUp className="w-4 h-4" />,
    tone: "text-emerald-600",
  },
  {
    id: "inventory",
    title: "Inventory",
    description: "What's low, what's blocking production, what to restock.",
    icon: <Boxes className="w-4 h-4" />,
    tone: "text-amber-600",
  },
  {
    id: "sales",
    title: "Sales performance",
    description: "Who's winning, who's idle, and where revenue comes from.",
    icon: <ShoppingCart className="w-4 h-4" />,
    tone: "text-sky-600",
  },
  {
    id: "campaign",
    title: "Campaign impact",
    description: "Goals hit, donations pledged, scholarship-grade evidence.",
    icon: <Heart className="w-4 h-4" />,
    tone: "text-rose-600",
  },
  {
    id: "actions",
    title: "Next actions",
    description: "Concrete moves to make before your next event.",
    icon: <ListChecks className="w-4 h-4" />,
    tone: "text-brand-600",
  },
];

const TYPE_STYLES: Record<
  BusinessInsight["type"],
  { icon: React.ReactNode; ring: string; bg: string; chip: string }
> = {
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    ring: "ring-amber-200",
    bg: "bg-amber-50",
    chip: "bg-amber-100 text-amber-800",
  },
  success: {
    icon: <CheckCircle2 className="w-4 h-4" />,
    ring: "ring-emerald-200",
    bg: "bg-emerald-50",
    chip: "bg-emerald-100 text-emerald-800",
  },
  tip: {
    icon: <Lightbulb className="w-4 h-4" />,
    ring: "ring-brand-200",
    bg: "bg-brand-50",
    chip: "bg-brand-100 text-brand-800",
  },
  info: {
    icon: <Info className="w-4 h-4" />,
    ring: "ring-sky-200",
    bg: "bg-sky-50",
    chip: "bg-sky-100 text-sky-800",
  },
};

export default function InsightsPage() {
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const campaigns = useStore((s) => s.campaigns);

  const insights = useMemo(
    () => generateInsights(products, orders, inventory, campaigns),
    [products, orders, inventory, campaigns]
  );

  // Bucket insights by category (default to "actions" if missing)
  const byCategory = useMemo(() => {
    const map = new Map<InsightCategory, BusinessInsight[]>();
    for (const c of CATEGORIES) map.set(c.id, []);
    for (const ins of insights) {
      const cat: InsightCategory = ins.category ?? "actions";
      map.get(cat)!.push(ins);
    }
    return map;
  }, [insights]);

  const totalCount = insights.length;
  const warningCount = insights.filter((i) => i.type === "warning").length;
  const successCount = insights.filter((i) => i.type === "success").length;

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Insights"
        subtitle="Rule-based business intelligence — generated from your real data. No AI black box, every recommendation is explainable."
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <SummaryCard
          label="Total insights"
          value={totalCount}
          icon={<Sparkles className="w-4 h-4" />}
          tone="text-ink-700"
        />
        <SummaryCard
          label="Warnings"
          value={warningCount}
          icon={<AlertTriangle className="w-4 h-4" />}
          tone="text-amber-600"
        />
        <SummaryCard
          label="Wins"
          value={successCount}
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="text-emerald-600"
        />
        <SummaryCard
          label="Next actions"
          value={byCategory.get("actions")?.length ?? 0}
          icon={<ListChecks className="w-4 h-4" />}
          tone="text-brand-600"
        />
      </div>

      {totalCount === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-5 h-5" />}
          title="No insights yet"
          description="Log a few orders and add products to start surfacing patterns. The engine activates as soon as it has data to learn from."
        />
      ) : (
        <div className="space-y-8">
          {CATEGORIES.map((cat) => {
            const items = byCategory.get(cat.id) ?? [];
            if (items.length === 0) return null;
            return (
              <section key={cat.id}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="font-bold text-ink-900 flex items-center gap-2">
                      <span className={cat.tone}>{cat.icon}</span>
                      {cat.title}
                    </h2>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {cat.description}
                    </p>
                  </div>
                  <span className="text-xs text-ink-500 font-medium">
                    {items.length} {items.length === 1 ? "insight" : "insights"}
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {items.map((ins) => (
                    <InsightCard key={ins.id} insight={ins} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <Card className="mt-8 bg-ink-900 text-white border-ink-900">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 grid place-items-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-sm">
            <div className="font-semibold">How this engine works</div>
            <p className="text-white/70 mt-1 leading-relaxed">
              Every insight on this page is generated by a transparent
              rule (e.g., &ldquo;if margin &lt; 20% and product is active &rarr;
              warn&rdquo;). No external AI, no hidden model. You can read every
              rule in <code className="text-brand-300">lib/insights.ts</code>{" "}
              and tune them to your team&apos;s business style.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-ink-100 p-3 shadow-soft">
      <div className={"flex items-center gap-2 " + tone}>
        {icon}
        <span className="text-xs uppercase tracking-wider font-semibold">
          {label}
        </span>
      </div>
      <div className="text-2xl font-extrabold text-ink-900 mt-1">{value}</div>
    </div>
  );
}

function InsightCard({ insight }: { insight: BusinessInsight }) {
  const s = TYPE_STYLES[insight.type];
  return (
    <div
      className={
        "rounded-2xl border border-ink-100 bg-white p-4 ring-1 " + s.ring
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={
            "w-9 h-9 rounded-xl grid place-items-center shrink-0 " + s.bg
          }
        >
          {s.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-ink-900">{insight.title}</h3>
            <span
              className={
                "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider " +
                s.chip
              }
            >
              {insight.type}
            </span>
          </div>
          <p className="text-sm text-ink-700 mt-1">{insight.description}</p>

          {insight.why && (
            <div className="mt-3">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500">
                Why it matters
              </div>
              <p className="text-sm text-ink-700 mt-0.5 leading-relaxed">
                {insight.why}
              </p>
            </div>
          )}

          {insight.todo && (
            <div className="mt-3">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500">
                What to do
              </div>
              <p className="text-sm text-ink-800 mt-0.5 leading-relaxed font-medium">
                {insight.todo}
              </p>
            </div>
          )}

          {insight.actionHref && insight.actionLabel && (
            <Link
              href={insight.actionHref}
              className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              {insight.actionLabel}
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
