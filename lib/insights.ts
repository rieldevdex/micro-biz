import type {
  BusinessInsight,
  Campaign,
  InventoryItem,
  Order,
  Product,
} from "./types";
import {
  aggregateOrders,
  bestSellingProduct,
  lowStockItems,
  maxProducibleUnits,
  profitMargin,
  salesByProduct,
  summarizeCampaign,
} from "./calculations";
import { describeInventory, describeProduct, formatUnitQuantity } from "./copy";

/**
 * Rule-based "AI Business Assistant".
 * Generates actionable, categorized insights from current state.
 */
export function generateInsights(
  products: Product[],
  orders: Order[],
  inventory: InventoryItem[],
  campaigns: Campaign[] = []
): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  const totals = aggregateOrders(orders);
  const sales = salesByProduct(orders);

  // ---------- Profitability ----------
  for (const p of products) {
    const m = profitMargin(p);
    if (p.isActive && m > 0 && m < 20) {
      const en = describeProduct(p.id, p.name);
      insights.push({
        id: `low-margin-${p.id}`,
        type: "warning",
        category: "profitability",
        title: `Low margin on ${p.name}`,
        description: `Catalog margin on ${en} is only ${m.toFixed(1)}%.`,
        why: "At under 20% margin, a single bad day or price hike on materials can make this product unprofitable.",
        todo: "Open the Cost Calculator, identify the most expensive ingredient, and either negotiate a cheaper supplier or raise the price closer to the recommended level.",
        actionLabel: "Open Cost Calculator",
        actionHref: "/calculator",
        priority: 80,
      });
    }
  }

  for (const row of sales) {
    if (row.unitsSold >= 5 && row.margin < 25) {
      const enPlural = describeProduct(row.productId, row.productName, true);
      insights.push({
        id: `bundle-${row.productId}`,
        type: "tip",
        category: "profitability",
        title: `${row.productName} sells well, but profit is thin`,
        description: `${enPlural.charAt(0).toUpperCase() + enPlural.slice(1)} sold ${row.unitsSold} units at only ${row.margin.toFixed(1)}% margin.`,
        why: "Volume without margin is busy work — you handle a lot of orders for very little profit per unit.",
        todo: "Bundle this with a higher-margin product (e.g., a drink), or trim 1-2 ingredient costs to lift margin above 30%.",
        actionLabel: "Review product",
        actionHref: "/products",
        priority: 70,
      });
    }
  }

  if (totals.margin >= 40 && totals.revenue > 0) {
    insights.push({
      id: `success-margin`,
      type: "success",
      category: "profitability",
      title: `Healthy ${totals.margin.toFixed(1)}% overall margin`,
      description: `Strong unit economics across your catalog.`,
      why: "A blended margin above 40% means you can reinvest in marketing, new products, or expand to a bigger booth without going broke.",
      todo: "Set aside a portion of profit for the next campaign's launch budget.",
      priority: 30,
    });
  }

  // ---------- Inventory ----------
  for (const inv of lowStockItems(inventory)) {
    const en = describeInventory(inv.id, inv.name);
    const remaining = formatUnitQuantity(inv.quantity, inv.unit);
    const threshold = formatUnitQuantity(inv.lowStockThreshold, inv.unit);
    insights.push({
      id: `low-stock-${inv.id}`,
      type: "warning",
      category: "inventory",
      title: `Low stock: ${en}`,
      description: `Only ${remaining} left, below the ${threshold} restock threshold.`,
      why: "If you run out mid-event, you lose sales and customer trust — booths that go empty mid-shift rarely recover.",
      todo: `Restock ${en} before your next booth shift. Aim for at least double the threshold.`,
      actionLabel: "Open Inventory",
      actionHref: "/inventory",
      priority: 90,
    });
  }

  for (const p of products) {
    if (!p.isActive) continue;
    const { max, limitingMaterial, limitingMaterialId } =
      maxProducibleUnits(p, inventory);
    if (limitingMaterial && max < 20) {
      const enProduct = describeProduct(p.id, p.name, true);
      const enMaterial = limitingMaterialId
        ? describeInventory(limitingMaterialId, limitingMaterial)
        : limitingMaterial;
      insights.push({
        id: `prod-limit-${p.id}`,
        type: "info",
        category: "inventory",
        title: `${p.name} production capped at ${max} units`,
        description: `${enMaterial.charAt(0).toUpperCase() + enMaterial.slice(1)} is the limiting material for ${enProduct}.`,
        why: "Even if you have time and customers, you cannot ship more than the limiting material allows. This silently caps your campaign revenue.",
        todo: `Restock ${enMaterial} or find a cheaper substitute before scaling marketing for ${enProduct}.`,
        actionLabel: "View Inventory",
        actionHref: "/inventory",
        priority: 75,
      });
    }
  }

  // ---------- Sales performance ----------
  for (const p of products) {
    if (!p.isActive) continue;
    const row = sales.find((s) => s.productId === p.id);
    if (!row || row.unitsSold === 0) {
      insights.push({
        id: `no-sales-${p.id}`,
        type: "info",
        category: "sales",
        title: `${p.name} has no sales yet`,
        description: `${describeProduct(p.id, p.name).charAt(0).toUpperCase() + describeProduct(p.id, p.name).slice(1)} is listed in your catalog but no one has bought it.`,
        why: "Inventory tied up in a product that doesn't move is dead capital — and shelf space at a booth is finite.",
        todo: "Try a launch promotion, social media post, or bundle it with your best-seller for one campaign before deciding whether to keep it.",
        actionLabel: "Create campaign",
        actionHref: "/campaigns",
        priority: 50,
      });
    }
  }

  const top = bestSellingProduct(orders);
  if (top && top.unitsSold >= 10) {
    insights.push({
      id: `top-spotlight-${top.productId}`,
      type: "success",
      category: "sales",
      title: `${top.productName} is your traffic driver`,
      description: `${top.unitsSold} units sold so far, generating ${top.revenue.toLocaleString("vi-VN")} ₫.`,
      why: "Your best-seller is what brings customers to the booth. Anything that improves it (taste, packaging, signage) compounds.",
      todo: "Make sure you never run out of materials for this product on event day.",
      actionLabel: "View product",
      actionHref: "/products",
      priority: 40,
    });
  }

  if (totals.profit > 0 && totals.orderCount >= 5) {
    insights.push({
      id: `break-even`,
      type: "success",
      category: "sales",
      title: `You are profitable`,
      description: `${totals.orderCount} orders generated ${Math.round(totals.profit).toLocaleString("vi-VN")} ₫ in profit.`,
      why: "Break-even is the first real milestone for a student business. From here, every order is upside.",
      todo: "Lock in the supply chain that got you here, then aim to grow profit per campaign by 20%.",
      priority: 60,
    });
  }

  // ---------- Campaign impact ----------
  for (const c of campaigns) {
    if (!c.donationPercent) continue;
    const s = summarizeCampaign(c, orders);
    if (s.donationAmount > 0) {
      insights.push({
        id: `donation-${c.id}`,
        type: "success",
        category: "campaign",
        title: `${c.name}: ${Math.round(s.donationAmount).toLocaleString("vi-VN")} ₫ pledged to charity`,
        description: `${c.donationPercent}% of campaign profit (${Math.round(s.totals.profit).toLocaleString("vi-VN")} ₫).`,
        why: "Quantified social impact is the difference between a club bake sale and a real fundraising operation. This number is portfolio gold.",
        todo: "Share this number publicly — on Instagram, school newsletter, or the campaign report.",
        actionLabel: "View Reports",
        actionHref: "/reports",
        priority: 65,
      });
    }
    if (c.goalRevenue && s.totals.revenue >= c.goalRevenue) {
      insights.push({
        id: `goal-rev-${c.id}`,
        type: "success",
        category: "campaign",
        title: `${c.name} hit its revenue goal`,
        description: `${Math.round(s.totals.revenue).toLocaleString("vi-VN")} ₫ vs ${c.goalRevenue.toLocaleString("vi-VN")} ₫ target.`,
        why: "Setting a goal and beating it is a leadership skill. Document it for your portfolio.",
        todo: "Generate a printable report and screenshot the result.",
        actionLabel: "Open Reports",
        actionHref: "/reports",
        priority: 55,
      });
    }
  }

  // ---------- Next actions (synthetic) ----------
  // If we're profitable AND have a thin-margin product → suggest bundling action
  const thinMarginRow = sales.find((r) => r.unitsSold >= 5 && r.margin < 25);
  if (totals.profit > 0 && thinMarginRow) {
    insights.push({
      id: `next-action-bundle`,
      type: "tip",
      category: "actions",
      title: `Test a bundle next campaign`,
      description: `Pair ${thinMarginRow.productName} with a high-margin drink in a combo for the next event.`,
      why: "A bundle lifts the average order value AND disguises the thin margin behind a popular item.",
      todo: "Create a new campaign called 'Bundle test' and price the combo 10% below the sum of parts.",
      actionLabel: "New campaign",
      actionHref: "/campaigns",
      priority: 45,
    });
  }

  return insights.sort((a, b) => b.priority - a.priority);
}
