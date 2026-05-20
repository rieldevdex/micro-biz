"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Campaign,
  InventoryItem,
  Order,
  Product,
  Workspace,
} from "./types";
import {
  seedCampaigns,
  seedInventory,
  seedOrders,
  seedProducts,
  seedWorkspace,
} from "./seed";

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

interface State {
  workspace: Workspace;
  products: Product[];
  inventory: InventoryItem[];
  orders: Order[];
  campaigns: Campaign[];
  hydrated: boolean;
}

interface Actions {
  setHydrated: (v: boolean) => void;
  resetDemo: () => void;
  // Workspace
  updateWorkspace: (patch: Partial<Workspace>) => void;
  // Products
  addProduct: (p: Omit<Product, "id" | "createdAt" | "workspaceId">) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // Inventory
  addInventory: (i: Omit<InventoryItem, "id" | "workspaceId">) => string;
  updateInventory: (id: string, patch: Partial<InventoryItem>) => void;
  deleteInventory: (id: string) => void;
  // Orders
  addOrder: (o: Omit<Order, "id" | "createdAt" | "workspaceId">) => string;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  // Campaigns
  addCampaign: (c: Omit<Campaign, "id" | "workspaceId">) => string;
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  deleteCampaign: (id: string) => void;
}

const initial: State = {
  workspace: seedWorkspace,
  products: seedProducts,
  inventory: seedInventory,
  orders: seedOrders,
  campaigns: seedCampaigns,
  hydrated: false,
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      setHydrated: (v) => set({ hydrated: v }),
      resetDemo: () =>
        set({
          workspace: seedWorkspace,
          products: seedProducts,
          inventory: seedInventory,
          orders: seedOrders,
          campaigns: seedCampaigns,
        }),
      updateWorkspace: (patch) =>
        set({ workspace: { ...get().workspace, ...patch } }),
      addProduct: (p) => {
        const id = uid("p");
        const product: Product = {
          ...p,
          id,
          workspaceId: get().workspace.id,
          createdAt: new Date().toISOString(),
        };
        set({ products: [product, ...get().products] });
        return id;
      },
      updateProduct: (id, patch) =>
        set({
          products: get().products.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      deleteProduct: (id) =>
        set({ products: get().products.filter((x) => x.id !== id) }),
      addInventory: (i) => {
        const id = uid("inv");
        const item: InventoryItem = { ...i, id, workspaceId: get().workspace.id };
        set({ inventory: [item, ...get().inventory] });
        return id;
      },
      updateInventory: (id, patch) =>
        set({
          inventory: get().inventory.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      deleteInventory: (id) =>
        set({ inventory: get().inventory.filter((x) => x.id !== id) }),
      addOrder: (o) => {
        const id = uid("o");
        const order: Order = {
          ...o,
          id,
          workspaceId: get().workspace.id,
          createdAt: new Date().toISOString(),
        };
        // Stock is consumed only when the order is NOT cancelled at creation.
        // Status changes after creation do not retroactively adjust stock —
        // model assumes materials were already prepared at order time.
        const shouldConsumeStock = order.orderStatus !== "cancelled";
        const products = shouldConsumeStock
          ? get().products.map((p) => {
              const it = order.items.find((x) => x.productId === p.id);
              return it
                ? { ...p, stockQuantity: Math.max(0, p.stockQuantity - it.quantity) }
                : p;
            })
          : get().products;
        set({ orders: [order, ...get().orders], products });
        return id;
      },
      updateOrder: (id, patch) =>
        set({
          orders: get().orders.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      deleteOrder: (id) =>
        set({ orders: get().orders.filter((x) => x.id !== id) }),
      addCampaign: (c) => {
        const id = uid("cmp");
        const camp: Campaign = { ...c, id, workspaceId: get().workspace.id };
        set({ campaigns: [camp, ...get().campaigns] });
        return id;
      },
      updateCampaign: (id, patch) =>
        set({
          campaigns: get().campaigns.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }),
      deleteCampaign: (id) =>
        set({ campaigns: get().campaigns.filter((x) => x.id !== id) }),
    }),
    {
      // Bump on seed-data changes to force a fresh re-seed for existing users
      name: "microbiz-store-v2",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
