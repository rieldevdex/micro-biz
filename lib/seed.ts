import type {
  Campaign,
  InventoryItem,
  Order,
  Product,
  Workspace,
} from "./types";

export const seedWorkspace: Workspace = {
  id: "ws_demo",
  name: "Lớp 11A2 — Charity Booth",
  ownerId: "user_demo",
  currency: "VND",
  createdAt: new Date().toISOString(),
  tagline: "A student business with heart",
  defaultDonationPercent: 50,
  founderDescription:
    "We are a Grade 11 student team running a charity booth at school. We sell drinks and handmade items, and pledge half of our profit to support children in remote highland communities in northern Vietnam.",
};

export const seedProducts: Product[] = [
  {
    id: "p_kombucha",
    workspaceId: "ws_demo",
    name: "Kombucha trà đào",
    category: "drink",
    sellingPrice: 15000,
    unitCost: 4300,
    stockQuantity: 40,
    emoji: "🍵",
    notes: "Brewed fresh every morning and chilled before service.",
    ingredients: [
      { id: "ig1", name: "Trà", costPerUnit: 300 },
      { id: "ig2", name: "Đường", costPerUnit: 500 },
      { id: "ig3", name: "Cup nhựa + nắp", costPerUnit: 2000 },
      { id: "ig4", name: "Nhãn dán", costPerUnit: 500 },
      { id: "ig5", name: "Khác (đá, ống hút)", costPerUnit: 1000 },
    ],
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
  },
  {
    id: "p_lemontea",
    workspaceId: "ws_demo",
    name: "Trà chanh sả",
    category: "drink",
    sellingPrice: 12000,
    unitCost: 4500,
    stockQuantity: 30,
    emoji: "🍋",
    ingredients: [
      { id: "ig6", name: "Trà + chanh", costPerUnit: 1500 },
      { id: "ig7", name: "Đường", costPerUnit: 500 },
      { id: "ig8", name: "Cup nhựa", costPerUnit: 2000 },
      { id: "ig9", name: "Khác", costPerUnit: 500 },
    ],
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    id: "p_keychain",
    workspaceId: "ws_demo",
    name: "Móc khóa handmade",
    category: "handmade",
    sellingPrice: 25000,
    unitCost: 19000,
    stockQuantity: 18,
    emoji: "🔑",
    notes: "Handmade. About 15 minutes per piece. Premium materials throughout.",
    ingredients: [
      { id: "ig10", name: "Vải nỉ + phụ kiện", costPerUnit: 8000 },
      { id: "ig11", name: "Móc khóa kim loại", costPerUnit: 4000 },
      { id: "ig12", name: "Hạt charm trang trí", costPerUnit: 3000 },
      { id: "ig13", name: "Bao bì + nhãn", costPerUnit: 2000 },
      { id: "ig14", name: "Khác (chỉ, keo)", costPerUnit: 2000 },
    ],
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
  },
  {
    id: "p_bracelet",
    workspaceId: "ws_demo",
    name: "Vòng tay handmade",
    category: "handmade",
    sellingPrice: 20000,
    unitCost: 8000,
    stockQuantity: 22,
    emoji: "💎",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
];

export const seedInventory: InventoryItem[] = [
  {
    id: "inv_cup",
    workspaceId: "ws_demo",
    name: "Cup nhựa 360ml",
    unit: "cup",
    quantity: 50,
    lowStockThreshold: 30,
    costPerUnit: 2000,
    perProductUsage: [
      { productId: "p_kombucha", amountPerUnit: 1 },
      { productId: "p_lemontea", amountPerUnit: 1 },
    ],
  },
  {
    id: "inv_label",
    workspaceId: "ws_demo",
    name: "Nhãn dán logo",
    unit: "label",
    quantity: 80,
    lowStockThreshold: 40,
    costPerUnit: 500,
    perProductUsage: [{ productId: "p_kombucha", amountPerUnit: 1 }],
  },
  {
    id: "inv_sugar",
    workspaceId: "ws_demo",
    name: "Đường",
    unit: "gram",
    quantity: 1200,
    lowStockThreshold: 500,
    costPerUnit: 25,
  },
  {
    id: "inv_tea",
    workspaceId: "ws_demo",
    name: "Trà khô",
    unit: "gram",
    quantity: 250,
    lowStockThreshold: 300,
    costPerUnit: 80,
  },
  {
    id: "inv_string",
    workspaceId: "ws_demo",
    name: "Dây vòng tay",
    unit: "pack",
    quantity: 12,
    lowStockThreshold: 5,
    costPerUnit: 3000,
    perProductUsage: [{ productId: "p_bracelet", amountPerUnit: 1 }],
  },
];

export const seedCampaigns: Campaign[] = [
  {
    id: "cmp_charity",
    workspaceId: "ws_demo",
    name: "Charity Sale Week",
    description:
      "A week-long charity sale to raise funds for children in remote highland communities. Booth set up at the school courtyard during break and after school.",
    startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    isActive: true,
    status: "active",
    donationPercent: 50,
    goalRevenue: 600000,
    goalProfit: 300000,
  },
  {
    id: "cmp_fair",
    workspaceId: "ws_demo",
    name: "School Fair Booth",
    description:
      "One-day pop-up booth at the school's annual Spring Fair.",
    startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    endDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    isActive: false,
    status: "completed",
    goalRevenue: 400000,
    goalProfit: 200000,
    lessonsLearned:
      "Trà chanh sả was the best-selling item by units, but its margin was lower than the kombucha's. Next time, we will bundle a handmade keychain with one drink to lift the average order value and offset the thin margin on handmade items.",
  },
];

function makeOrder(
  daysAgo: number,
  campaignId: string | undefined,
  items: { product: Product; qty: number }[],
  customer?: string
): Order {
  return {
    id: `o_${daysAgo}_${Math.random().toString(36).slice(2, 7)}`,
    workspaceId: "ws_demo",
    campaignId,
    customerName: customer,
    items: items.map((it) => ({
      productId: it.product.id,
      productName: it.product.name,
      quantity: it.qty,
      unitPrice: it.product.sellingPrice,
      unitCost: it.product.unitCost,
    })),
    orderStatus: "delivered",
    paymentStatus: "paid",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * daysAgo).toISOString(),
  };
}

// Product index references for readability
const P_KOMBUCHA = seedProducts[0];
const P_LEMONTEA = seedProducts[1];
const P_KEYCHAIN = seedProducts[2];
const P_BRACELET = seedProducts[3];

/**
 * Seed orders are designed to teach a clear business lesson:
 *  - Trà chanh sả is the BEST-SELLING product (most cups out the door)
 *  - Kombucha is the MOST PROFITABLE product (higher margin × decent volume)
 *  - Móc khóa has STRONG REVENUE but THIN MARGIN (24%) — the cautionary product
 *  - Vòng tay is bottlenecked by Dây vòng tay inventory
 */
export const seedOrders: Order[] = [
  // --- Charity Sale Week (active, last 7 days) — 10 orders ---
  makeOrder(0, "cmp_charity", [{ product: P_LEMONTEA, qty: 3 }], "Minh"),
  makeOrder(0, "cmp_charity", [{ product: P_KOMBUCHA, qty: 2 }], "Lan"),
  makeOrder(1, "cmp_charity", [{ product: P_LEMONTEA, qty: 2 }], "Hùng"),
  makeOrder(1, "cmp_charity", [{ product: P_KEYCHAIN, qty: 2 }], "Khoa"),
  makeOrder(2, "cmp_charity", [{ product: P_LEMONTEA, qty: 3 }], "Booth walk-in"),
  makeOrder(2, "cmp_charity", [{ product: P_KOMBUCHA, qty: 2 }], "Cô Hằng"),
  makeOrder(3, "cmp_charity", [
    { product: P_KEYCHAIN, qty: 1 },
    { product: P_BRACELET, qty: 1 },
  ], "Anh Vũ"),
  makeOrder(4, "cmp_charity", [
    { product: P_LEMONTEA, qty: 2 },
    { product: P_KOMBUCHA, qty: 2 },
  ], "Trang"),
  makeOrder(5, "cmp_charity", [
    { product: P_LEMONTEA, qty: 1 },
    { product: P_KEYCHAIN, qty: 1 },
  ], "Booth walk-in"),
  makeOrder(6, "cmp_charity", [
    { product: P_KOMBUCHA, qty: 1 },
    { product: P_BRACELET, qty: 1 },
  ]),

  // --- School Fair Booth (past, ~25-27 days ago) — 3 orders ---
  makeOrder(25, "cmp_fair", [
    { product: P_LEMONTEA, qty: 5 },
    { product: P_KOMBUCHA, qty: 5 },
    { product: P_KEYCHAIN, qty: 3 },
  ], "Booth fair"),
  makeOrder(26, "cmp_fair", [
    { product: P_LEMONTEA, qty: 4 },
    { product: P_KEYCHAIN, qty: 3 },
  ], "Booth fair"),
  makeOrder(27, "cmp_fair", [
    { product: P_KOMBUCHA, qty: 4 },
    { product: P_LEMONTEA, qty: 2 },
    { product: P_BRACELET, qty: 1 },
  ], "Cô giáo Vy"),
];
