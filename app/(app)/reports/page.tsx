"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  getCampaignStatus,
  lowStockItems,
  summarizeCampaign,
  salesByProduct,
} from "@/lib/calculations";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import {
  describeInventory,
  describeProduct,
  formatUnitQuantity,
} from "@/lib/copy";
import {
  Card,
  EmptyState,
  PageHeader,
  Select,
} from "@/components/ui";
import {
  Printer,
  Heart,
  Trophy,
  Star,
  AlertTriangle,
  Lightbulb,
  Target,
  FileText,
  Sprout,
  Users,
  Package,
  TrendingUp,
} from "lucide-react";
import type { Campaign, Order } from "@/lib/types";

export default function ReportsPage() {
  return (
    <Suspense fallback={null}>
      <ReportsPageInner />
    </Suspense>
  );
}

function ReportsPageInner() {
  const campaigns = useStore((s) => s.campaigns);
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const products = useStore((s) => s.products);
  const workspace = useStore((s) => s.workspace);

  const params = useSearchParams();
  const queryCampaignId = params.get("campaign");

  // Derive default during render — no effect needed. User selection (if any)
  // takes priority, then ?campaign=, then the first campaign.
  const [userPick, setUserPick] = useState<string | null>(null);
  const selectedId =
    userPick ??
    (queryCampaignId && campaigns.find((c) => c.id === queryCampaignId)
      ? queryCampaignId
      : campaigns[0]?.id ?? "");
  const setSelectedId = (id: string) => setUserPick(id);

  const campaign = campaigns.find((c) => c.id === selectedId);

  if (campaigns.length === 0) {
    return (
      <div className="pb-20 lg:pb-8">
        <PageHeader
          title="Reports"
          subtitle="Print-ready campaign reports for scholarship portfolios and impact reviews."
        />
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No campaigns to report on yet"
          description="Create a campaign and log a few orders, then come back here for a polished report."
          action={
            <Link href="/campaigns" className="btn-primary">
              Create campaign
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-8 print-container">
      <div className="no-print">
        <PageHeader
          title="Reports"
          subtitle="Print-ready campaign reports for scholarship portfolios and impact reviews."
          action={
            <button
              onClick={() => window.print()}
              className="btn-primary"
              disabled={!campaign}
            >
              <Printer className="w-4 h-4" /> Print / Save as PDF
            </button>
          }
        />
        <Card className="mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <label className="text-sm font-medium text-ink-700">
              Campaign:
            </label>
            <Select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="!w-auto min-w-[260px]"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({getCampaignStatus(c)})
                </option>
              ))}
            </Select>
            <span className="text-xs text-ink-500">
              Tip: Use your browser&apos;s print dialog to save as PDF.
            </span>
          </div>
        </Card>
      </div>

      {campaign && (
        <Report
          campaign={campaign}
          orders={orders}
          inventory={inventory}
          workspaceName={workspace.name}
          founderDescription={workspace.founderDescription}
          allCampaignsCount={campaigns.length}
          allProductsCount={products.length}
        />
      )}
    </div>
  );
}

function Report({
  campaign,
  orders,
  inventory,
  workspaceName,
  founderDescription,
  allCampaignsCount,
  allProductsCount,
}: {
  campaign: Campaign;
  orders: Order[];
  inventory: ReturnType<typeof useStore.getState>["inventory"];
  workspaceName: string;
  founderDescription?: string;
  allCampaignsCount: number;
  allProductsCount: number;
}) {
  const summary = useMemo(
    () => summarizeCampaign(campaign, orders),
    [campaign, orders]
  );
  const campaignOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.campaignId === campaign.id && o.orderStatus !== "cancelled"
      ),
    [orders, campaign.id]
  );
  const productSales = useMemo(
    () => salesByProduct(campaignOrders).sort((a, b) => b.revenue - a.revenue),
    [campaignOrders]
  );
  const lowStock = useMemo(() => lowStockItems(inventory), [inventory]);

  const status = getCampaignStatus(campaign);
  const { totals, bestSelling, mostProfitable, donationAmount, customerCount } =
    summary;

  // Bottlenecks affecting products that sold in this campaign.
  // We carry both the raw seed names (for display in the data lists) and
  // English descriptors (for the flowing prose recommendations below).
  const bottlenecks = useMemo(() => {
    const soldProductIds = new Set(productSales.map((p) => p.productId));
    const result: {
      productId: string;
      product: string;
      productEn: string;
      max: number;
      materialId: string;
      material: string;
      materialEn: string;
    }[] = [];
    for (const pid of soldProductIds) {
      const row = productSales.find((s) => s.productId === pid);
      if (!row) continue;
      const limitingInv = inventory.find((inv) =>
        (inv.perProductUsage ?? []).some(
          (u) => u.productId === pid && u.amountPerUnit > 0
        )
      );
      if (!limitingInv) continue;
      const usage = limitingInv.perProductUsage!.find(
        (u) => u.productId === pid
      )!;
      const max = Math.floor(limitingInv.quantity / usage.amountPerUnit);
      if (max < 50) {
        result.push({
          productId: pid,
          product: row.productName,
          productEn: describeProduct(pid, row.productName, true),
          max,
          materialId: limitingInv.id,
          material: limitingInv.name,
          materialEn: describeInventory(limitingInv.id, limitingInv.name),
        });
      }
    }
    return result;
  }, [inventory, productSales]);

  const avgOrderValue =
    totals.orderCount > 0 ? totals.revenue / totals.orderCount : 0;

  // Rule-based recommendations
  const recommendations = useMemo(() => {
    const recs: string[] = [];
    const thin = productSales.find((p) => p.unitsSold >= 3 && p.margin < 25);
    if (thin) {
      recs.push(
        `${thin.productName} sold ${thin.unitsSold} units but only at ${thin.margin.toFixed(1)}% margin. Next campaign, bundle it with a high-margin drink to lift average order value.`
      );
    }
    if (donationAmount > 0) {
      recs.push(
        `Share the ${formatCurrency(donationAmount)} donation publicly (Instagram, school newsletter). Quantified social impact is the most under-used asset in student fundraising.`
      );
    }
    if (campaign.goalRevenue && totals.revenue < campaign.goalRevenue) {
      const gap = campaign.goalRevenue - totals.revenue;
      recs.push(
        `Missed revenue goal by ${formatCurrency(gap)}. Either extend the campaign by one shift, or raise prices on your best-seller by 10%.`
      );
    }
    if (campaign.goalRevenue && totals.revenue >= campaign.goalRevenue) {
      recs.push(
        `Beat the revenue goal — congratulations. Next time, set a stretch goal 30% higher and try a new product.`
      );
    }
    if (bottlenecks.length > 0) {
      recs.push(
        `Inventory constraint: ${bottlenecks
          .map(
            (b) =>
              `${b.materialEn} caps ${b.productEn} at ${b.max} units`
          )
          .join("; ")}. Restock these before the next event — they silently cap your revenue ceiling.`
      );
    }
    if (totals.margin >= 40) {
      recs.push(
        `Margin of ${totals.margin.toFixed(1)}% is healthy. Reinvest a portion of profit into marketing (a printed menu, a banner) for the next campaign.`
      );
    }
    if (mostProfitable && bestSelling && mostProfitable.productId !== bestSelling.productId) {
      recs.push(
        `Your best-seller (${bestSelling.productName}) and most-profitable product (${mostProfitable.productName}) are different. Promote ${mostProfitable.productName} harder to lift overall profit, even if volume is lower.`
      );
    }
    if (recs.length === 0) {
      recs.push(
        `Keep tracking every order. The story this report tells is only as good as the data you log.`
      );
    }
    return recs;
  }, [
    productSales,
    donationAmount,
    campaign.goalRevenue,
    totals.revenue,
    totals.margin,
    bottlenecks,
    bestSelling,
    mostProfitable,
  ]);

  if (totals.orderCount === 0) {
    return (
      <Card>
        <div className="text-center py-8">
          <FileText className="w-10 h-10 mx-auto text-ink-300 mb-3" />
          <h3 className="font-semibold text-ink-900">No orders in this campaign yet</h3>
          <p className="text-sm text-ink-600 mt-1 max-w-md mx-auto">
            Log at least one order linked to <strong>{campaign.name}</strong> to
            generate a meaningful report.
          </p>
          <Link href="/orders" className="btn-primary mt-4 inline-flex">
            Log an order
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <article className="space-y-6 max-w-4xl mx-auto">
      {/* ---------- HEADER ---------- */}
      <Card className="bg-gradient-to-br from-brand-50 to-white border-brand-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white grid place-items-center shadow-soft">
            <Sprout className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-wider text-brand-700 font-semibold">
              Campaign Report
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900 leading-tight mt-0.5">
              {campaign.name}
            </h1>
            <div className="text-sm text-ink-700 mt-1">
              {workspaceName} ·{" "}
              <span className="capitalize">{status}</span> ·{" "}
              {formatDate(campaign.startDate)}
              {campaign.endDate ? " → " + formatDate(campaign.endDate) : " → ongoing"}
            </div>
          </div>
        </div>
        {founderDescription && (
          <p className="text-sm text-ink-700 mt-4 leading-relaxed">
            {founderDescription}
          </p>
        )}
      </Card>

      {/* ---------- BUSINESS PROBLEM ---------- */}
      <section>
        <SectionTitle icon={<Lightbulb className="w-4 h-4" />}>
          The business problem
        </SectionTitle>
        <Card>
          <p className="text-sm text-ink-800 leading-relaxed">
            Students running booths and fundraisers often know how much{" "}
            <strong>revenue</strong> they made. Very few know their real{" "}
            <strong>profit</strong>, their <strong>margin per product</strong>,
            or what <strong>inventory bottleneck</strong> capped their potential.
            This report breaks down{" "}
            <strong>{campaign.name}</strong> using actual order data — every
            number below comes from logged orders, not estimates.
          </p>
          {campaign.description && (
            <p className="text-sm text-ink-700 mt-3 italic">
              &ldquo;{campaign.description}&rdquo;
            </p>
          )}
        </Card>
      </section>

      {/* ---------- FINANCIAL SUMMARY ---------- */}
      <section>
        <SectionTitle icon={<TrendingUp className="w-4 h-4" />}>
          Financial summary
        </SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <BigStat label="Revenue" value={formatCurrency(totals.revenue)} />
          <BigStat label="Cost" value={formatCurrency(totals.cost)} />
          <BigStat
            label="Gross profit"
            value={formatCurrency(totals.profit)}
            tone={totals.profit > 0 ? "text-emerald-600" : "text-rose-600"}
          />
          <BigStat
            label="Profit margin"
            value={formatPercent(totals.margin)}
            tone={
              totals.margin >= 40
                ? "text-emerald-600"
                : totals.margin >= 25
                ? "text-amber-600"
                : "text-rose-600"
            }
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          <BigStat label="Orders" value={formatNumber(totals.orderCount)} />
          <BigStat label="Units sold" value={formatNumber(totals.unitsSold)} />
          <BigStat label="Customers" value={formatNumber(customerCount)} />
          <BigStat
            label="Avg order value"
            value={formatCurrency(avgOrderValue)}
          />
        </div>

        {/* Goal progress */}
        {(campaign.goalRevenue || campaign.goalProfit) && (
          <Card className="mt-3">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500 mb-2">
              Goal progress
            </div>
            <div className="space-y-3">
              {campaign.goalRevenue && (
                <GoalLine
                  label="Revenue goal"
                  achieved={totals.revenue}
                  goal={campaign.goalRevenue}
                />
              )}
              {campaign.goalProfit && (
                <GoalLine
                  label="Profit goal"
                  achieved={totals.profit}
                  goal={campaign.goalProfit}
                />
              )}
            </div>
          </Card>
        )}
      </section>

      {/* ---------- DONATION IMPACT ---------- */}
      {donationAmount > 0 && (
        <section>
          <SectionTitle icon={<Heart className="w-4 h-4 text-rose-600" />}>
            Donation impact
          </SectionTitle>
          <Card className="bg-rose-50 border-rose-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white grid place-items-center shrink-0">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-rose-700">
                  {formatCurrency(donationAmount)}
                </div>
                <div className="text-sm text-ink-700 mt-1">
                  {campaign.donationPercent}% of {formatCurrency(totals.profit)}{" "}
                  campaign profit, pledged to charity. Every order logged
                  contributed real revenue to this total.
                </div>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* ---------- PRODUCTS SOLD ---------- */}
      <section>
        <SectionTitle icon={<Package className="w-4 h-4" />}>
          Products sold
        </SectionTitle>
        <Card>
          <div className="overflow-x-auto -mx-5">
            <table className="table-base">
              <thead>
                <tr>
                  <th className="!pl-5">Product</th>
                  <th>Units</th>
                  <th>Revenue</th>
                  <th>Cost</th>
                  <th>Profit</th>
                  <th className="!pr-5">Margin</th>
                </tr>
              </thead>
              <tbody>
                {productSales.map((p) => (
                  <tr key={p.productId}>
                    <td className="!pl-5 font-medium">{p.productName}</td>
                    <td>{formatNumber(p.unitsSold)}</td>
                    <td>{formatCurrency(p.revenue)}</td>
                    <td>{formatCurrency(p.revenue - p.profit)}</td>
                    <td className="font-semibold">
                      {formatCurrency(p.profit)}
                    </td>
                    <td className="!pr-5 font-semibold">
                      {formatPercent(p.margin)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-ink-50 font-bold">
                  <td className="!pl-5">Total</td>
                  <td>{formatNumber(totals.unitsSold)}</td>
                  <td>{formatCurrency(totals.revenue)}</td>
                  <td>{formatCurrency(totals.cost)}</td>
                  <td>{formatCurrency(totals.profit)}</td>
                  <td className="!pr-5">{formatPercent(totals.margin)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* ---------- TOP PRODUCTS ---------- */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card className="bg-amber-50 border-amber-200">
          <div className="flex items-center gap-2 text-amber-700">
            <Trophy className="w-4 h-4" />
            <div className="text-xs uppercase tracking-wider font-semibold">
              Best-selling
            </div>
          </div>
          {bestSelling ? (
            <>
              <div className="text-xl font-bold text-ink-900 mt-1">
                {bestSelling.productName}
              </div>
              <div className="text-sm text-ink-700">
                {bestSelling.unitsSold} units · {formatCurrency(bestSelling.revenue)} revenue
              </div>
            </>
          ) : (
            <div className="text-sm text-ink-500 italic">No sales yet</div>
          )}
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <div className="flex items-center gap-2 text-emerald-700">
            <Star className="w-4 h-4" />
            <div className="text-xs uppercase tracking-wider font-semibold">
              Most profitable
            </div>
          </div>
          {mostProfitable ? (
            <>
              <div className="text-xl font-bold text-ink-900 mt-1">
                {mostProfitable.productName}
              </div>
              <div className="text-sm text-ink-700">
                {formatCurrency(mostProfitable.profit)} profit at{" "}
                {formatPercent(mostProfitable.margin)} margin
              </div>
            </>
          ) : (
            <div className="text-sm text-ink-500 italic">No profit yet</div>
          )}
        </Card>
      </section>

      {/* ---------- WARNINGS ---------- */}
      {(bottlenecks.length > 0 || lowStock.length > 0) && (
        <section>
          <SectionTitle icon={<AlertTriangle className="w-4 h-4 text-amber-600" />}>
            Warnings &amp; constraints
          </SectionTitle>
          <Card className="bg-amber-50 border-amber-200 space-y-3">
            {bottlenecks.length > 0 && (
              <div>
                <div className="text-sm font-semibold text-ink-900 mb-1">
                  Inventory bottlenecks
                </div>
                <ul className="text-sm text-ink-700 space-y-1 list-disc list-inside">
                  {bottlenecks.map((b) => (
                    <li key={b.productId}>
                      <strong>{b.product}</strong> capped at {b.max} units
                      because {b.materialEn} is the limiting material.
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {lowStock.length > 0 && (
              <div>
                <div className="text-sm font-semibold text-ink-900 mb-1">
                  Low stock (across workspace)
                </div>
                <ul className="text-sm text-ink-700 space-y-1 list-disc list-inside">
                  {lowStock.map((s) => (
                    <li key={s.id}>
                      <strong>{s.name}</strong>:{" "}
                      {formatUnitQuantity(s.quantity, s.unit)} left
                      (threshold{" "}
                      {formatUnitQuantity(s.lowStockThreshold, s.unit)})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {productSales.some((p) => p.margin < 25 && p.unitsSold >= 3) && (
              <div>
                <div className="text-sm font-semibold text-ink-900 mb-1">
                  Low-margin warning
                </div>
                <ul className="text-sm text-ink-700 space-y-1 list-disc list-inside">
                  {productSales
                    .filter((p) => p.margin < 25 && p.unitsSold >= 3)
                    .map((p) => (
                      <li key={p.productId}>
                        <strong>{p.productName}</strong> sold {p.unitsSold} units
                        but only at {formatPercent(p.margin)} margin
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </Card>
        </section>
      )}

      {/* ---------- LESSONS LEARNED ---------- */}
      {campaign.lessonsLearned && (
        <section>
          <SectionTitle icon={<Lightbulb className="w-4 h-4 text-amber-600" />}>
            Lessons learned
          </SectionTitle>
          <Card>
            <p className="text-sm text-ink-800 leading-relaxed whitespace-pre-line">
              {campaign.lessonsLearned}
            </p>
          </Card>
        </section>
      )}

      {/* ---------- RECOMMENDATIONS ---------- */}
      <section>
        <SectionTitle icon={<Target className="w-4 h-4 text-brand-600" />}>
          Recommendations for next campaign
        </SectionTitle>
        <Card>
          <ol className="text-sm text-ink-800 leading-relaxed space-y-3 list-decimal list-inside">
            {recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ol>
        </Card>
      </section>

      {/* ---------- IMPACT METRICS ---------- */}
      <section>
        <SectionTitle icon={<Users className="w-4 h-4" />}>
          Impact metrics
        </SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <BigStat label="Customers served" value={formatNumber(customerCount)} />
          <BigStat label="Orders fulfilled" value={formatNumber(totals.orderCount)} />
          <BigStat label="Units delivered" value={formatNumber(totals.unitsSold)} />
          <BigStat
            label={donationAmount > 0 ? "Pledged to charity" : "Total profit"}
            value={formatCurrency(
              donationAmount > 0 ? donationAmount : totals.profit
            )}
            tone={donationAmount > 0 ? "text-rose-600" : "text-emerald-600"}
          />
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="text-center text-xs text-ink-500 pt-6 border-t border-ink-100">
        Generated by{" "}
        <span className="font-semibold text-ink-700">MicroBiz Growth Lab</span>{" "}
        — student-run business intelligence. Workspace: {workspaceName} ·{" "}
        {allCampaignsCount} campaigns · {allProductsCount} products tracked.
      </footer>
    </article>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <h2 className="text-sm uppercase tracking-wider font-bold text-ink-700 mb-2 flex items-center gap-2">
      {icon} {children}
    </h2>
  );
}

function BigStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-ink-100 p-3">
      <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500">
        {label}
      </div>
      <div className={"font-extrabold text-lg mt-0.5 " + (tone || "text-ink-900")}>
        {value}
      </div>
    </div>
  );
}

function GoalLine({
  label,
  achieved,
  goal,
}: {
  label: string;
  achieved: number;
  goal: number;
}) {
  const pct = Math.max(0, Math.min(100, (achieved / goal) * 100));
  const hit = achieved >= goal;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-ink-700">{label}</span>
        <span className={hit ? "text-emerald-600 font-semibold" : "text-ink-700"}>
          {formatCurrency(achieved)} / {formatCurrency(goal)} ·{" "}
          {pct.toFixed(0)}% {hit && "✓"}
        </span>
      </div>
      <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
        <div
          className={(hit ? "bg-emerald-500" : "bg-brand-500") + " h-full"}
          style={{ width: pct + "%" }}
        />
      </div>
    </div>
  );
}
