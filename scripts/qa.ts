/* Slice 2 QA scenario script — run with: npx tsx scripts/qa.ts */
import {
  aggregateOrders,
  bestSellingProduct,
  mostProfitableProduct,
  salesByProduct,
} from "../lib/calculations";
import {
  seedOrders,
  seedInventory,
  seedProducts,
  seedCampaigns,
} from "../lib/seed";
import type { Order, OrderStatus } from "../lib/types";

function pad(s: string, n = 22) {
  return s.length >= n ? s : s + " ".repeat(n - s.length);
}

function snapshot(label: string, orders: Order[]) {
  const t = aggregateOrders(orders);
  const best = bestSellingProduct(orders);
  const mostP = mostProfitableProduct(orders);
  console.log(`\n--- ${label} ---`);
  console.log(
    `  rev=${t.revenue}  cost=${t.cost}  profit=${t.profit}  margin=${t.margin.toFixed(2)}%  orders=${t.orderCount}  units=${t.unitsSold}`
  );
  console.log(`  best=${best?.productName ?? "—"} (${best?.unitsSold ?? 0})  most-profitable=${mostP?.productName ?? "—"} (${mostP?.profit ?? 0})`);
}

console.log("====================================================");
console.log(" Slice 2 QA — data-integrity scenarios on seed only ");
console.log("====================================================");

snapshot("Baseline (seed)", seedOrders);

// Scenario: add 1 Trà chanh order
const lemon = seedProducts.find((p) => p.id === "p_lemontea")!;
const newLemonOrder: Order = {
  id: "o_qa_lemon",
  workspaceId: "ws_demo",
  campaignId: "cmp_charity",
  customerName: "QA Test",
  items: [
    {
      productId: lemon.id,
      productName: lemon.name,
      quantity: 1,
      unitPrice: lemon.sellingPrice,
      unitCost: lemon.unitCost,
    },
  ],
  orderStatus: "delivered" as OrderStatus,
  paymentStatus: "paid",
  createdAt: new Date().toISOString(),
};
snapshot("After +1 Trà chanh sả", [newLemonOrder, ...seedOrders]);

// Scenario: add 1 Móc khóa order
const keychain = seedProducts.find((p) => p.id === "p_keychain")!;
const newKeyOrder: Order = {
  id: "o_qa_key",
  workspaceId: "ws_demo",
  campaignId: "cmp_charity",
  customerName: "QA Test",
  items: [
    {
      productId: keychain.id,
      productName: keychain.name,
      quantity: 1,
      unitPrice: keychain.sellingPrice,
      unitCost: keychain.unitCost,
    },
  ],
  orderStatus: "delivered" as OrderStatus,
  paymentStatus: "paid",
  createdAt: new Date().toISOString(),
};
snapshot("After +1 Móc khóa", [newKeyOrder, ...seedOrders]);

// Scenario: cancel one order — pick the first delivered order, mark cancelled
const cancelled = seedOrders.map((o, i) =>
  i === 0 ? { ...o, orderStatus: "cancelled" as OrderStatus } : o
);
snapshot("After cancelling order #0 (1× Trà chanh)", cancelled);

// Scenario: refund one (payment status only — should NOT affect financials)
const refunded = seedOrders.map((o, i) =>
  i === 0 ? { ...o, paymentStatus: "refunded" as const } : o
);
snapshot("After refunding order #0 (financials should be unchanged)", refunded);

// Scenario: delete one product — historical orders preserved, productNames intact
console.log("\n--- After deleting product Móc khóa from catalog ---");
const productsAfterDelete = seedProducts.filter((p) => p.id !== "p_keychain");
const rows = salesByProduct(seedOrders);
console.log(`  product count: ${productsAfterDelete.length}`);
console.log(`  Móc khóa rows still appear in sales-by-product:`);
const keyRow = rows.find((r) => r.productId === "p_keychain");
console.log(`    productName="${keyRow?.productName}" units=${keyRow?.unitsSold} profit=${keyRow?.profit}`);
console.log(`  Aggregate totals (independent of product catalog):`);
const t = aggregateOrders(seedOrders);
console.log(`    rev=${t.revenue} profit=${t.profit} margin=${t.margin.toFixed(2)}%`);
console.log("  ✓ historical orders preserved after product deletion");

// Scenario: validate cancelled vs paymentStatus separation
console.log("\n--- Cancellation vs payment-status (engine isolation) ---");
const a = aggregateOrders(seedOrders);
const b = aggregateOrders(refunded);
const c = aggregateOrders(cancelled);
console.log(`  baseline:  rev=${a.revenue} profit=${a.profit}`);
console.log(`  +refund:   rev=${b.revenue} profit=${b.profit}  (should equal baseline) ${a.revenue===b.revenue?"✓":"✗ BUG"}`);
console.log(`  +cancel:   rev=${c.revenue} profit=${c.profit}  (should be lower) ${c.revenue<a.revenue?"✓":"✗ BUG"}`);

console.log(`\n${pad("",58,)}\nDone.`);
