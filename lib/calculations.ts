import type {
  Product,
  Order,
  InventoryItem,
  Ingredient,
  Campaign,
  CampaignStatus,
} from "./types";

// ---------- Product-level ----------

export function ingredientsTotal(ingredients: Ingredient[] | undefined): number {
  if (!ingredients) return 0;
  return ingredients.reduce((sum, i) => sum + (Number(i.costPerUnit) || 0), 0);
}

export function profitPerUnit(p: Pick<Product, "sellingPrice" | "unitCost">): number {
  return (p.sellingPrice || 0) - (p.unitCost || 0);
}

export function profitMargin(p: Pick<Product, "sellingPrice" | "unitCost">): number {
  if (!p.sellingPrice) return 0;
  return (profitPerUnit(p) / p.sellingPrice) * 100;
}

export function recommendedPrice(unitCost: number, desiredMarginPct: number): number {
  const m = Math.min(Math.max(desiredMarginPct, 0), 95) / 100;
  if (m >= 1) return unitCost; // safety
  return Math.round(unitCost / (1 - m));
}

export function breakEvenQuantity(fixedCosts: number, perUnitProfit: number): number {
  if (perUnitProfit <= 0) return Infinity;
  return Math.ceil(fixedCosts / perUnitProfit);
}

// ---------- Inventory-constrained production ----------

/**
 * Maximum units of `product` that can be produced given current inventory.
 * Uses InventoryItem.perProductUsage to find limiting material.
 * Falls back to product.stockQuantity if no material mapping exists.
 */
export function maxProducibleUnits(
  product: Product,
  inventory: InventoryItem[]
): { max: number; limitingMaterial?: string; limitingMaterialId?: string } {
  const usages = inventory
    .map((inv) => {
      const u = inv.perProductUsage?.find((x) => x.productId === product.id);
      if (!u || u.amountPerUnit <= 0) return null;
      return {
        material: inv.name,
        materialId: inv.id,
        max: Math.floor(inv.quantity / u.amountPerUnit),
      };
    })
    .filter(Boolean) as { material: string; materialId: string; max: number }[];

  if (usages.length === 0) {
    return { max: product.stockQuantity };
  }
  const limiter = usages.reduce((acc, cur) => (cur.max < acc.max ? cur : acc));
  return {
    max: limiter.max,
    limitingMaterial: limiter.material,
    limitingMaterialId: limiter.materialId,
  };
}

// ---------- Order aggregations ----------

export interface OrderTotals {
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  orderCount: number;
  unitsSold: number;
}

export function aggregateOrders(orders: Order[]): OrderTotals {
  let revenue = 0;
  let cost = 0;
  let units = 0;
  for (const o of orders) {
    if (o.orderStatus === "cancelled") continue;
    for (const it of o.items) {
      revenue += it.unitPrice * it.quantity;
      cost += it.unitCost * it.quantity;
      units += it.quantity;
    }
  }
  const profit = revenue - cost;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  return {
    revenue,
    cost,
    profit,
    margin,
    orderCount: orders.filter((o) => o.orderStatus !== "cancelled").length,
    unitsSold: units,
  };
}

export interface ProductSalesRow {
  productId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
  profit: number;
  margin: number;
}

export function salesByProduct(orders: Order[]): ProductSalesRow[] {
  const map = new Map<string, ProductSalesRow>();
  for (const o of orders) {
    if (o.orderStatus === "cancelled") continue;
    for (const it of o.items) {
      const r = map.get(it.productId) ?? {
        productId: it.productId,
        productName: it.productName,
        unitsSold: 0,
        revenue: 0,
        profit: 0,
        margin: 0,
      };
      r.unitsSold += it.quantity;
      r.revenue += it.unitPrice * it.quantity;
      r.profit += (it.unitPrice - it.unitCost) * it.quantity;
      map.set(it.productId, r);
    }
  }
  for (const r of map.values()) {
    r.margin = r.revenue > 0 ? (r.profit / r.revenue) * 100 : 0;
  }
  return Array.from(map.values());
}

export function bestSellingProduct(orders: Order[]): ProductSalesRow | undefined {
  const rows = salesByProduct(orders);
  if (!rows.length) return undefined;
  return rows.reduce((a, b) => (a.unitsSold >= b.unitsSold ? a : b));
}

export function mostProfitableProduct(orders: Order[]): ProductSalesRow | undefined {
  const rows = salesByProduct(orders);
  if (!rows.length) return undefined;
  return rows.reduce((a, b) => (a.profit >= b.profit ? a : b));
}

// ---------- Inventory ----------

export function lowStockItems(items: InventoryItem[]): InventoryItem[] {
  return items.filter((i) => i.quantity <= i.lowStockThreshold);
}

// ---------- Campaign ----------

/** Derive a campaign's status, falling back to the legacy isActive boolean. */
export function getCampaignStatus(c: Campaign): CampaignStatus {
  if (c.status) return c.status;
  return c.isActive ? "active" : "completed";
}

export interface CampaignSummary {
  campaign: Campaign;
  totals: OrderTotals;
  bestSelling?: ProductSalesRow;
  mostProfitable?: ProductSalesRow;
  donationAmount: number;
  customerCount: number;
}

export function summarizeCampaign(
  campaign: Campaign,
  orders: Order[]
): CampaignSummary {
  const scoped = orders.filter((o) => o.campaignId === campaign.id);
  const totals = aggregateOrders(scoped);
  const donationAmount = campaign.donationPercent
    ? Math.max(0, (totals.profit * campaign.donationPercent) / 100)
    : 0;
  const customers = new Set(
    scoped
      .filter((o) => o.orderStatus !== "cancelled")
      .map((o) => o.customerName?.trim().toLowerCase() || o.id)
  );
  return {
    campaign,
    totals,
    bestSelling: bestSellingProduct(scoped),
    mostProfitable: mostProfitableProduct(scoped),
    donationAmount,
    customerCount: customers.size,
  };
}

// ---------- Time-series for charts ----------

export interface DailyPoint {
  date: string; // YYYY-MM-DD
  revenue: number;
  profit: number;
}

export function dailySeries(orders: Order[], days = 14): DailyPoint[] {
  const out: DailyPoint[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, revenue: 0, profit: 0 });
  }
  const idx = new Map(out.map((p, i) => [p.date, i]));
  for (const o of orders) {
    if (o.orderStatus === "cancelled") continue;
    const key = o.createdAt.slice(0, 10);
    const i = idx.get(key);
    if (i === undefined) continue;
    for (const it of o.items) {
      out[i].revenue += it.unitPrice * it.quantity;
      out[i].profit += (it.unitPrice - it.unitCost) * it.quantity;
    }
  }
  return out;
}
