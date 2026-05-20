/* QA verification script — run with: npx tsx scripts/verify.ts */
import {
  aggregateOrders,
  bestSellingProduct,
  mostProfitableProduct,
  lowStockItems,
  maxProducibleUnits,
  salesByProduct,
  summarizeCampaign,
  recommendedPrice,
  breakEvenQuantity,
  profitMargin,
} from "../lib/calculations";
import {
  seedOrders,
  seedInventory,
  seedProducts,
  seedCampaigns,
} from "../lib/seed";

function fmt(n: number) {
  return n.toLocaleString("vi-VN");
}

console.log("=== Aggregate ===");
const t = aggregateOrders(seedOrders);
console.log("revenue:", fmt(t.revenue));
console.log("cost:   ", fmt(t.cost));
console.log("profit: ", fmt(t.profit));
console.log("margin: ", t.margin.toFixed(2) + "%");
console.log("orders: ", t.orderCount);
console.log("units:  ", t.unitsSold);

console.log("\n=== Per product ===");
for (const r of salesByProduct(seedOrders).sort((a, b) => b.revenue - a.revenue)) {
  console.log(
    `${r.productName.padEnd(22)} units=${String(r.unitsSold).padStart(3)}  rev=${fmt(r.revenue).padStart(8)}  profit=${fmt(r.profit).padStart(8)}  margin=${r.margin.toFixed(1)}%`
  );
}

console.log("\n=== Best selling ===");
const b = bestSellingProduct(seedOrders);
console.log(b?.productName, "units:", b?.unitsSold);

console.log("\n=== Most profitable ===");
const m = mostProfitableProduct(seedOrders);
console.log(m?.productName, "profit:", fmt(m?.profit ?? 0));

console.log("\n=== Low stock ===");
for (const i of lowStockItems(seedInventory)) {
  console.log(`${i.name}: ${i.quantity} ${i.unit} (threshold ${i.lowStockThreshold})`);
}

console.log("\n=== Max producible per product ===");
for (const p of seedProducts) {
  const r = maxProducibleUnits(p, seedInventory);
  console.log(
    `${p.name.padEnd(22)} max=${r.max}  bottleneck=${r.limitingMaterial ?? "(stockQty)"}`
  );
}

console.log("\n=== Per-product margin (catalog price) ===");
for (const p of seedProducts) {
  console.log(
    `${p.name.padEnd(22)} price=${fmt(p.sellingPrice)}  cost=${fmt(p.unitCost)}  margin=${profitMargin(p).toFixed(1)}%`
  );
}

console.log("\n=== Campaigns ===");
for (const c of seedCampaigns) {
  const s = summarizeCampaign(c, seedOrders);
  console.log(
    `${c.name.padEnd(22)} rev=${fmt(s.totals.revenue)} profit=${fmt(s.totals.profit)} margin=${s.totals.margin.toFixed(1)}% donation=${fmt(s.donationAmount)} customers=${s.customerCount}`
  );
}

console.log("\n=== Spec examples ===");
console.log("recommendedPrice(7000, 30%) =", recommendedPrice(7000, 30));
console.log("recommendedPrice(7000, 50%) =", recommendedPrice(7000, 50));
console.log("breakEvenQuantity(500000, 8000) =", breakEvenQuantity(500000, 8000));
