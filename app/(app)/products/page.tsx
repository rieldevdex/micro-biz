"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import {
  bestSellingProduct,
  maxProducibleUnits,
  mostProfitableProduct,
  profitMargin,
  profitPerUnit,
  salesByProduct,
} from "@/lib/calculations";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  FormGrid,
  MarginBadge,
  Modal,
  NumberInput,
  PageHeader,
  Select,
  TextArea,
  TextInput,
} from "@/components/ui";
import {
  Plus,
  Pencil,
  Trash2,
  Trophy,
  Star,
  TrendingDown,
  AlertTriangle,
  Package,
} from "lucide-react";
import type { Product, ProductCategory } from "@/lib/types";

const CATEGORIES: { value: ProductCategory; label: string; emoji: string }[] = [
  { value: "drink", label: "Drink", emoji: "Drink" },
  { value: "food", label: "Food", emoji: "Food" },
  { value: "handmade", label: "Handmade", emoji: "Handmade" },
  { value: "merch", label: "Merch", emoji: "Merch" },
  { value: "service", label: "Service", emoji: "Service" },
  { value: "other", label: "Other", emoji: "Other" },
];

type FormState = {
  name: string;
  category: ProductCategory;
  sellingPrice: number;
  unitCost: number;
  stockQuantity: number;
  emoji: string;
  notes: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: "",
  category: "other",
  sellingPrice: 0,
  unitCost: 0,
  stockQuantity: 0,
  emoji: "",
  notes: "",
  isActive: true,
};

export default function ProductsPage() {
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);
  const inventory = useStore((s) => s.inventory);
  const addProduct = useStore((s) => s.addProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const sales = useMemo(() => salesByProduct(orders), [orders]);
  const best = useMemo(() => bestSellingProduct(orders)?.productId, [orders]);
  const profitable = useMemo(
    () => mostProfitableProduct(orders)?.productId,
    [orders]
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      sellingPrice: p.sellingPrice,
      unitCost: p.unitCost,
      stockQuantity: p.stockQuantity,
      emoji: p.emoji ?? "",
      notes: p.notes ?? "",
      isActive: p.isActive,
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || form.sellingPrice <= 0) return;
    if (editingId) {
      updateProduct(editingId, { ...form, name: form.name.trim() });
    } else {
      addProduct({ ...form, name: form.name.trim() });
    }
    setOpen(false);
  }

  const previewProfit = profitPerUnit({
    sellingPrice: form.sellingPrice,
    unitCost: form.unitCost,
  });
  const previewMargin = profitMargin({
    sellingPrice: form.sellingPrice,
    unitCost: form.unitCost,
  });

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Products"
        subtitle="Manage your menu. Each product shows live profit, margin health, and how it ranks in real sales."
        action={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add product
          </button>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          icon={<Package className="w-5 h-5" />}
          title="No products yet"
          description="Add your first product to start tracking pricing, costs, and margin."
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="w-4 h-4" /> Add product
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((p) => {
            const margin = profitMargin(p);
            const perUnit = profitPerUnit(p);
            const row = sales.find((s) => s.productId === p.id);
            const isBest = best === p.id;
            const isMostProfitable = profitable === p.id;
            const thinMargin = !!row && row.unitsSold >= 5 && row.margin < 25;
            const cap = maxProducibleUnits(p, inventory);
            return (
              <Card key={p.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-ink-50 grid place-items-center text-2xl shrink-0">
                      {p.emoji || "📦"}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-ink-900 truncate">
                        {p.name}
                      </div>
                      <div className="text-xs text-ink-500 capitalize">
                        {p.category}
                        {!p.isActive && (
                          <span className="ml-2 text-rose-500">· paused</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(p)}
                      className="btn-ghost !p-2"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Delete " + p.name + "? Past orders are preserved."
                          )
                        )
                          deleteProduct(p.id);
                      }}
                      className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {isBest && (
                    <Badge tone="warning">
                      <Trophy className="w-3 h-3" /> Best-selling
                    </Badge>
                  )}
                  {isMostProfitable && (
                    <Badge tone="success">
                      <Star className="w-3 h-3" /> Most profitable
                    </Badge>
                  )}
                  {thinMargin && (
                    <Badge tone="danger">
                      <TrendingDown className="w-3 h-3" /> Strong sales · thin margin
                    </Badge>
                  )}
                  {cap.limitingMaterial && cap.max < 20 && (
                    <Badge tone="warning">
                      <AlertTriangle className="w-3 h-3" /> Capped at {cap.max}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-sm">
                  <Stat label="Price" value={formatCurrency(p.sellingPrice)} />
                  <Stat label="Cost" value={formatCurrency(p.unitCost)} />
                  <Stat
                    label="Profit / unit"
                    value={formatCurrency(perUnit)}
                    valueClass="text-emerald-600"
                  />
                </div>

                <div className="flex items-center justify-between mt-4">
                  <MarginBadge margin={margin} />
                  <div className="text-xs text-ink-500">
                    Stock{" "}
                    <span className="font-semibold text-ink-900">
                      {formatNumber(p.stockQuantity)}
                    </span>
                    {cap.limitingMaterial && (
                      <span className="ml-2">
                        · max{" "}
                        <span className="font-semibold text-ink-900">
                          {formatNumber(cap.max)}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {row && row.unitsSold > 0 && (
                  <div className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-600 flex items-center justify-between gap-2">
                    <span>
                      Sold{" "}
                      <span className="font-semibold text-ink-900">
                        {row.unitsSold}
                      </span>
                    </span>
                    <span className="hidden sm:inline">
                      Rev{" "}
                      <span className="font-semibold text-ink-900">
                        {formatCurrency(row.revenue)}
                      </span>
                    </span>
                    <span>
                      Profit{" "}
                      <span className="font-semibold text-ink-900">
                        {formatCurrency(row.profit)}
                      </span>
                    </span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit product" : "Add product"}
        wide
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              form="product-form"
              className="btn-primary"
              disabled={!form.name.trim() || form.sellingPrice <= 0}
            >
              {editingId ? "Save changes" : "Add product"}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit} className="space-y-4">
          <FormGrid cols={2}>
            <Field label="Product name" className="sm:col-span-2">
              <TextInput
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Kombucha trà đào"
                required
                autoFocus
              />
            </Field>
            <Field label="Category">
              <Select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as ProductCategory,
                  }))
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Emoji" hint="Optional visual icon">
              <TextInput
                value={form.emoji}
                onChange={(e) =>
                  setForm((f) => ({ ...f, emoji: e.target.value }))
                }
                maxLength={4}
                placeholder="📦"
              />
            </Field>
            <Field label="Selling price (₫)">
              <NumberInput
                value={form.sellingPrice || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    sellingPrice: Number(e.target.value) || 0,
                  }))
                }
                step={500}
                min={0}
                required
              />
            </Field>
            <Field label="Unit cost (₫)" hint="Use Cost Calculator for ingredient breakdown">
              <NumberInput
                value={form.unitCost || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    unitCost: Number(e.target.value) || 0,
                  }))
                }
                step={500}
                min={0}
              />
            </Field>
            <Field label="Stock (finished units)">
              <NumberInput
                value={form.stockQuantity || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    stockQuantity: Math.max(
                      0,
                      Math.floor(Number(e.target.value) || 0)
                    ),
                  }))
                }
                step={1}
                min={0}
              />
            </Field>
            <Field label="Active">
              <Select
                value={form.isActive ? "1" : "0"}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isActive: e.target.value === "1" }))
                }
              >
                <option value="1">Active</option>
                <option value="0">Paused</option>
              </Select>
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <TextArea
                rows={2}
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Optional internal notes"
              />
            </Field>
          </FormGrid>

          <div className="rounded-2xl bg-ink-50 border border-ink-100 p-4">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500 mb-2">
              Live preview
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <div className="text-ink-500 text-xs">Profit / unit</div>
                <div className="font-semibold text-emerald-600">
                  {formatCurrency(previewProfit)}
                </div>
              </div>
              <div>
                <div className="text-ink-500 text-xs">Margin</div>
                <div className="font-semibold">
                  {form.sellingPrice > 0 ? formatPercent(previewMargin) : "—"}
                </div>
              </div>
              <div>
                <div className="text-ink-500 text-xs">Status</div>
                <div className="mt-0.5">
                  {form.sellingPrice > 0 ? (
                    <MarginBadge margin={previewMargin} />
                  ) : (
                    <span className="text-ink-400 text-xs">Set price</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Stat({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <div className="text-[11px] text-ink-500 uppercase tracking-wide font-semibold">
        {label}
      </div>
      <div className={"font-semibold text-ink-900 " + (valueClass ?? "")}>
        {value}
      </div>
    </div>
  );
}
