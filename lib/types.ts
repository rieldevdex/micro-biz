export type ID = string;

export interface User {
  id: ID;
  name: string;
  email?: string;
}

export interface Workspace {
  id: ID;
  name: string;
  ownerId: ID;
  currency: "VND" | "USD";
  createdAt: string;
  tagline?: string;
  defaultDonationPercent?: number;
  founderDescription?: string;
}

export type ProductCategory =
  | "drink"
  | "food"
  | "handmade"
  | "merch"
  | "service"
  | "other";

export interface Ingredient {
  id: ID;
  name: string;
  costPerUnit: number; // cost contribution per finished product unit
  notes?: string;
}

export interface Product {
  id: ID;
  workspaceId: ID;
  name: string;
  category: ProductCategory;
  sellingPrice: number;
  unitCost: number; // derived from ingredients OR set manually
  stockQuantity: number; // finished-goods stock
  emoji?: string;
  imageUrl?: string;
  notes?: string;
  ingredients?: Ingredient[];
  isActive: boolean;
  createdAt: string;
}

export type InventoryUnit =
  | "piece"
  | "cup"
  | "bottle"
  | "label"
  | "gram"
  | "ml"
  | "pack";

export interface InventoryItem {
  id: ID;
  workspaceId: ID;
  name: string;
  unit: InventoryUnit;
  quantity: number;
  lowStockThreshold: number;
  costPerUnit?: number;
  // optional: amount of this material consumed per 1 unit of a product
  perProductUsage?: { productId: ID; amountPerUnit: number }[];
}

export type OrderStatus = "pending" | "preparing" | "ready" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface OrderItem {
  productId: ID;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface Order {
  id: ID;
  workspaceId: ID;
  campaignId?: ID;
  customerName?: string;
  items: OrderItem[];
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
}

export type CampaignStatus = "planned" | "active" | "completed";

export interface Campaign {
  id: ID;
  workspaceId: ID;
  name: string;
  description?: string;
  startDate: string;
  endDate?: string;
  goalRevenue?: number;
  goalProfit?: number;
  donationPercent?: number; // % of profit pledged for donation
  isActive: boolean;
  /** Optional explicit status. Falls back to derived from isActive if missing. */
  status?: CampaignStatus;
  lessonsLearned?: string;
}

export type InsightCategory =
  | "profitability"
  | "inventory"
  | "sales"
  | "campaign"
  | "actions";

export interface BusinessInsight {
  id: ID;
  type: "warning" | "tip" | "success" | "info";
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  priority: number; // higher = more urgent
  category?: InsightCategory;
  /** Why it matters for the business */
  why?: string;
  /** What the team should do next */
  todo?: string;
}
