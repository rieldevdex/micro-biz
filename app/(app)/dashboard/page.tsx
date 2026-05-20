"use client";

import { useStore } from "@/lib/store";
import {
  aggregateOrders,
  bestSellingProduct,
  dailySeries,
  lowStockItems,
  mostProfitableProduct,
  salesByProduct,
  summarizeCampaign,
} from "@/lib/calculations";
import { generateInsights } from "@/lib/insights";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import {
  Card,
  InsightCard,
  KpiCard,
  PageHeader,
  SectionHeader,
} from "@/components/ui";
import { RevenueProfitChart } from "@/components/Charts";
import {
  CircleDollarSign,
  TrendingUp,
  Receipt,
  Percent,
  AlertTriangle,
  Trophy,
  Star,
  Heart,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const campaigns = useStore((s) => s.campaigns);

  const totals = aggregateOrders(orders);
  const series = dailySeries(orders, 14);
  const best = bestSellingProduct(orders);
  const profitable = mostProfitableProduct(orders);
  const productSales = salesByProduct(orders).sort(
    (a, b) => b.revenue - a.revenue
  );
  const lowStock = lowStockItems(inventory);
  const insights = generateInsights(products, orders, inventory, campaigns);
  const charityCampaign = campaigns.find((c) => c.donationPercent && c.isActive);
  const charitySummary = charityCampaign
    ? summarizeCampaign(charityCampaign, orders)
    : null;
  const donationAmount = charitySummary?.donationAmount ?? 0;

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Dashboard"
        subtitle="A live snapshot of your student business — revenue, costs, profit, inventory health, and what to do next."
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Revenue"
          value={formatCurrency(totals.revenue)}
          hint={`${totals.orderCount} orders`}
          tone="brand"
          icon={<CircleDollarSign className="w-4 h-4" />}
        />
        <KpiCard
          label="Gross Profit"
          value={formatCurrency(totals.profit)}
          hint={`${formatPercent(totals.margin)} margin`}
          tone="success"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <KpiCard
          label="Total Cost"
          value={formatCurrency(totals.cost)}
          hint={`${formatNumber(totals.unitsSold)} units sold`}
          icon={<Receipt className="w-4 h-4" />}
        />
        <KpiCard
          label="Profit Margin"
          value={formatPercent(totals.margin)}
          hint={totals.margin >= 30 ? "Healthy" : "Room to improve"}
          tone={totals.margin >= 30 ? "success" : "warning"}
          icon={<Percent className="w-4 h-4" />}
        />
      </div>

      {/* Chart + best/profitable */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-6">
        <Card className="xl:col-span-2">
          <SectionHeader
            title="Revenue & profit"
            subtitle="Last 14 days, all campaigns combined"
          />
          <RevenueProfitChart data={series} />
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 grid place-items-center">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Best-selling product
                </div>
                <div className="font-semibold text-ink-900">
                  {best?.productName ?? "—"}
                </div>
                <div className="text-xs text-ink-500">
                  {best ? `${formatNumber(best.unitsSold)} units sold` : "No sales yet"}
                </div>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 grid place-items-center">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Most profitable product
                </div>
                <div className="font-semibold text-ink-900">
                  {profitable?.productName ?? "—"}
                </div>
                <div className="text-xs text-ink-500">
                  {profitable
                    ? `${formatCurrency(profitable.profit)} profit · ${formatPercent(profitable.margin)} margin`
                    : "No data yet"}
                </div>
              </div>
            </div>
          </Card>
          {charityCampaign && (
            <Card className="bg-gradient-to-br from-rose-50 to-amber-50 border-rose-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 grid place-items-center">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                    Impact pledged
                  </div>
                  <div className="font-semibold text-ink-900">
                    {formatCurrency(donationAmount)}
                  </div>
                  <div className="text-xs text-ink-600">
                    {charityCampaign.donationPercent}% of profit · {charityCampaign.name}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="mt-8">
        <SectionHeader
          title="Business Assistant"
          subtitle="Rule-based suggestions generated from your live data"
        />
        {insights.length === 0 ? (
          <Card>
            <div className="text-sm text-ink-500">
              No insights yet — add products and orders to see recommendations.
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.slice(0, 6).map((i) => (
              <InsightCard
                key={i.id}
                title={i.title}
                description={i.description}
                type={i.type}
              />
            ))}
          </div>
        )}
      </div>

      {/* Inventory + Top products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-8">
        <Card>
          <SectionHeader
            title="Inventory alerts"
            subtitle="Materials at or below your low-stock threshold"
          />
          {lowStock.length === 0 ? (
            <div className="text-sm text-ink-500">
              All materials are above threshold. ✅
            </div>
          ) : (
            <ul className="space-y-2">
              {lowStock.map((i) => (
                <li
                  key={i.id}
                  className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-ink-900">
                      {i.name}
                    </span>
                  </div>
                  <div className="text-xs text-ink-700">
                    {i.quantity} {i.unit} left · threshold {i.lowStockThreshold}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <SectionHeader
            title="Top products"
            subtitle="Ranked by revenue across all campaigns"
          />
          {productSales.length === 0 ? (
            <div className="text-sm text-ink-500">No sales data yet.</div>
          ) : (
            <div className="overflow-x-auto -mx-5">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Units</th>
                    <th>Revenue</th>
                    <th>Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {productSales.slice(0, 5).map((r) => (
                    <tr key={r.productId}>
                      <td className="font-medium">{r.productName}</td>
                      <td>{formatNumber(r.unitsSold)}</td>
                      <td>{formatCurrency(r.revenue)}</td>
                      <td>{formatPercent(r.margin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Demo workspace explainer */}
      <Card className="mt-8 bg-ink-900 text-white border-ink-900">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-brand-200 font-semibold">
              You&apos;re in the demo workspace
            </div>
            <div className="font-semibold mt-1">
              All data is stored locally in your browser
            </div>
            <div className="text-sm text-ink-300 mt-1">
              No signup, no server. Add products, log orders, run a campaign,
              then print a report. Use{" "}
              <span className="font-semibold text-white">Reset demo</span> in
              the topbar (or Settings) to restore the original Vietnamese
              charity-booth seed at any time.
            </div>
          </div>
          <Link href="/reports" className="btn-secondary shrink-0">
            See sample report
          </Link>
        </div>
      </Card>
    </div>
  );
}
