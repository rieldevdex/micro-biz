"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { lowStockItems } from "@/lib/calculations";
import { formatNumber } from "@/lib/format";
import { formatUnitQuantity } from "@/lib/copy";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  FormGrid,
  Modal,
  NumberInput,
  PageHeader,
  SectionHeader,
  Select,
  TextInput,
} from "@/components/ui";
import {
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  Cuboid,
  Boxes,
  Layers,
  CupSoda,
  Tag,
} from "lucide-react";
import type { InventoryItem, InventoryUnit, Product } from "@/lib/types";

const UNITS: { value: InventoryUnit; label: string }[] = [
  { value: "piece", label: "piece" },
  { value: "cup", label: "cup" },
  { value: "bottle", label: "bottle" },
  { value: "label", label: "label" },
  { value: "gram", label: "gram" },
  { value: "ml", label: "ml" },
  { value: "pack", label: "pack" },
];

type FormState = {
  name: string;
  unit: InventoryUnit;
  quantity: number;
  lowStockThreshold: number;
  costPerUnit: number;
  perProductUsage: { productId: string; amountPerUnit: number }[];
};

const emptyForm: FormState = {
  name: "",
  unit: "piece",
  quantity: 0,
  lowStockThreshold: 0,
  costPerUnit: 0,
  perProductUsage: [],
};

/**
 * Computes a "shared bottleneck" group: an inventory item that limits
 * multiple products simultaneously. The most teaching example: 50 cups
 * limit BOTH Kombucha AND Trà chanh sả combined production.
 */
function findSharedBottlenecks(
  inventory: InventoryItem[],
  products: Product[]
) {
  return inventory
    .map((inv) => {
      const consumers = (inv.perProductUsage ?? []).filter(
        (u) => u.amountPerUnit > 0
      );
      if (consumers.length === 0) return null;
      const productList = consumers
        .map((u) => products.find((p) => p.id === u.productId))
        .filter((p): p is Product => !!p && p.isActive);
      if (productList.length === 0) return null;
      // Combined max units = inv.quantity / min(amountPerUnit). For shared cups
      // both drinks use 1 cup each, so 50 cups = 50 drinks total.
      const minUsage = Math.min(...consumers.map((c) => c.amountPerUnit));
      const combinedMax = Math.floor(inv.quantity / minUsage);
      return {
        inv,
        productList,
        combinedMax,
        shared: productList.length >= 2,
      };
    })
    .filter(
      (
        b
      ): b is {
        inv: InventoryItem;
        productList: Product[];
        combinedMax: number;
        shared: boolean;
      } => b !== null
    );
}

export default function InventoryPage() {
  const inventory = useStore((s) => s.inventory);
  const products = useStore((s) => s.products);
  const addInventory = useStore((s) => s.addInventory);
  const updateInventory = useStore((s) => s.updateInventory);
  const deleteInventory = useStore((s) => s.deleteInventory);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const lowStock = lowStockItems(inventory);
  const bottlenecks = useMemo(
    () => findSharedBottlenecks(inventory, products),
    [inventory, products]
  );

  // Drink-cup story: cups shared by drinks = the showcase constraint
  const cupBottleneck = bottlenecks.find((b) => b.shared);
  // Solo bottlenecks (1 product, low max): e.g. Vòng tay limited by Dây vòng tay
  const tightSolo = bottlenecks.filter(
    (b) => !b.shared && b.combinedMax < 20
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }
  function openEdit(item: InventoryItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      unit: item.unit,
      quantity: item.quantity,
      lowStockThreshold: item.lowStockThreshold,
      costPerUnit: item.costPerUnit ?? 0,
      perProductUsage: item.perProductUsage ?? [],
    });
    setOpen(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload: Omit<InventoryItem, "id" | "workspaceId"> = {
      name: form.name.trim(),
      unit: form.unit,
      quantity: form.quantity,
      lowStockThreshold: form.lowStockThreshold,
      costPerUnit: form.costPerUnit || undefined,
      perProductUsage: form.perProductUsage.filter((u) => u.amountPerUnit > 0),
    };
    if (editingId) updateInventory(editingId, payload);
    else addInventory(payload);
    setOpen(false);
  }

  function toggleUsage(productId: string, amount: number) {
    setForm((f) => {
      const existing = f.perProductUsage.find((u) => u.productId === productId);
      if (existing) {
        return {
          ...f,
          perProductUsage: f.perProductUsage.map((u) =>
            u.productId === productId
              ? { ...u, amountPerUnit: amount }
              : u
          ),
        };
      }
      return {
        ...f,
        perProductUsage: [...f.perProductUsage, { productId, amountPerUnit: amount }],
      };
    });
  }

  function unitIcon(u: InventoryUnit) {
    if (u === "cup" || u === "bottle") return <CupSoda className="w-4 h-4" />;
    if (u === "label") return <Tag className="w-4 h-4" />;
    if (u === "pack") return <Layers className="w-4 h-4" />;
    return <Cuboid className="w-4 h-4" />;
  }

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Inventory"
        subtitle="Track raw materials and packaging. We surface real bottlenecks — the materials that quietly cap your sales."
        action={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> Add item
          </button>
        }
      />

      {/* Bottleneck spotlight cards */}
      {(cupBottleneck || tightSolo.length > 0 || lowStock.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {cupBottleneck && (
            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 lg:col-span-1">
              <div className="flex items-center gap-2 text-amber-700 text-xs font-semibold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> Shared bottleneck
              </div>
              <div className="mt-2 text-3xl font-bold text-ink-900">
                {formatNumber(cupBottleneck.inv.quantity)}{" "}
                <span className="text-base font-medium text-ink-600">
                  left
                </span>
              </div>
              <div className="text-sm text-ink-700 mt-1 font-medium">
                {cupBottleneck.inv.name}
              </div>
              <div className="mt-3 text-sm text-ink-700">
                Drink sales are capped at{" "}
                <strong>{cupBottleneck.combinedMax} total units</strong>,
                shared between{" "}
                <strong>
                  {cupBottleneck.productList.map((p) => p.name).join(" + ")}
                </strong>
                . Restock {cupBottleneck.inv.name.toLowerCase()} to lift the
                ceiling.
              </div>
            </Card>
          )}

          {tightSolo.map((b) => {
            const p = b.productList[0];
            return (
              <Card key={b.inv.id} className="bg-sky-50 border-sky-200">
                <div className="flex items-center gap-2 text-sky-700 text-xs font-semibold uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" /> Production cap
                </div>
                <div className="mt-2 text-3xl font-bold text-ink-900">
                  {b.combinedMax}{" "}
                  <span className="text-base font-medium text-ink-600">
                    {p.name}
                  </span>
                </div>
                <div className="text-sm text-ink-700 mt-1">
                  Limited by <strong>{b.inv.name}</strong> (
                  {formatUnitQuantity(b.inv.quantity, b.inv.unit)} left)
                </div>
                <div className="text-sm text-ink-600 mt-3">
                  Restock {b.inv.name} to scale {p.name} sales beyond{" "}
                  {b.combinedMax} units.
                </div>
              </Card>
            );
          })}

          {lowStock.length > 0 && (
            <Card className="bg-rose-50 border-rose-200">
              <div className="flex items-center gap-2 text-rose-700 text-xs font-semibold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> Low-stock alerts
              </div>
              <div className="mt-2 text-3xl font-bold text-ink-900">
                {lowStock.length}{" "}
                <span className="text-base font-medium text-ink-600">
                  {lowStock.length === 1 ? "item" : "items"}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {lowStock.map((i) => (
                  <li key={i.id} className="flex items-center justify-between">
                    <span className="font-medium text-ink-900">{i.name}</span>
                    <span className="text-xs text-ink-600">
                      {formatUnitQuantity(i.quantity, i.unit)} · threshold{" "}
                      {formatUnitQuantity(i.lowStockThreshold, i.unit)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {inventory.length === 0 ? (
        <EmptyState
          icon={<Boxes className="w-5 h-5" />}
          title="No inventory items yet"
          description="Add raw materials and packaging so the dashboard can warn you about bottlenecks."
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="w-4 h-4" /> Add item
            </button>
          }
        />
      ) : (
        <Card>
          <SectionHeader
            title="All inventory"
            subtitle="Click an item to edit its quantity, threshold, and which products consume it."
          />
          <div className="overflow-x-auto -mx-5">
            <table className="table-base">
              <thead>
                <tr>
                  <th className="!pl-5">Item</th>
                  <th>Quantity</th>
                  <th>Threshold</th>
                  <th>Used by</th>
                  <th className="!pr-5"></th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((it) => {
                  const isLow = it.quantity <= it.lowStockThreshold;
                  const consumers = (it.perProductUsage ?? [])
                    .map((u) => products.find((p) => p.id === u.productId))
                    .filter((p): p is Product => !!p);
                  return (
                    <tr key={it.id}>
                      <td className="!pl-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-ink-50 grid place-items-center text-ink-600 shrink-0">
                            {unitIcon(it.unit)}
                          </div>
                          <div>
                            <div className="font-semibold text-ink-900">
                              {it.name}
                            </div>
                            <div className="text-xs text-ink-500 capitalize">
                              {it.unit}
                              {it.costPerUnit
                                ? ` · ${formatNumber(it.costPerUnit)}₫ per ${it.unit}`
                                : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="font-semibold">
                          {formatUnitQuantity(it.quantity, it.unit)
                            .split(" ")
                            .map((part, idx) =>
                              idx === 0 ? (
                                <span key={idx}>{part}</span>
                              ) : (
                                <span
                                  key={idx}
                                  className="text-ink-500 font-normal"
                                >
                                  {" "}
                                  {part}
                                </span>
                              )
                            )}
                        </div>
                        {isLow && (
                          <Badge tone="danger">
                            <AlertTriangle className="w-3 h-3" /> Low stock
                          </Badge>
                        )}
                      </td>
                      <td className="text-ink-600">
                        {formatUnitQuantity(it.lowStockThreshold, it.unit)}
                      </td>
                      <td>
                        {consumers.length === 0 ? (
                          <span className="text-ink-400 text-xs">
                            Not mapped to any product
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {consumers.map((p) => (
                              <Badge key={p.id} tone="neutral">
                                {p.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="!pr-5">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(it)}
                            className="btn-ghost !p-2"
                            aria-label="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (
                                confirm("Delete inventory item " + it.name + "?")
                              )
                                deleteInventory(it.id);
                            }}
                            className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit inventory item" : "Add inventory item"}
        wide
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              form="inv-form"
              className="btn-primary"
              disabled={!form.name.trim()}
            >
              {editingId ? "Save changes" : "Add item"}
            </button>
          </>
        }
      >
        <form id="inv-form" onSubmit={handleSubmit} className="space-y-4">
          <FormGrid cols={2}>
            <Field label="Item name" className="sm:col-span-2">
              <TextInput
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Cup nhựa 360ml"
                required
                autoFocus
              />
            </Field>
            <Field label="Unit">
              <Select
                value={form.unit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unit: e.target.value as InventoryUnit }))
                }
              >
                {UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Cost per unit (₫)" hint="Optional">
              <NumberInput
                value={form.costPerUnit || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    costPerUnit: Number(e.target.value) || 0,
                  }))
                }
                step={100}
                min={0}
              />
            </Field>
            <Field label="Quantity on hand">
              <NumberInput
                value={form.quantity || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quantity: Number(e.target.value) || 0 }))
                }
                step={1}
                min={0}
                required
              />
            </Field>
            <Field
              label="Low-stock threshold"
              hint="Get an alert when quantity drops to this level"
            >
              <NumberInput
                value={form.lowStockThreshold || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    lowStockThreshold: Number(e.target.value) || 0,
                  }))
                }
                step={1}
                min={0}
              />
            </Field>
          </FormGrid>

          {/* Per-product usage mapping */}
          <div className="rounded-2xl bg-ink-50 border border-ink-100 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2">
              Used by which products
            </div>
            <div className="text-xs text-ink-600 mb-3">
              Set how much of this item goes into one finished unit of each
              product. Used to compute production caps.
            </div>
            <div className="space-y-2">
              {products.map((p) => {
                const usage = form.perProductUsage.find(
                  (u) => u.productId === p.id
                );
                const amount = usage?.amountPerUnit ?? 0;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 bg-white rounded-xl border border-ink-100 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{p.emoji || "📦"}</span>
                      <span className="text-sm font-medium text-ink-900 truncate">
                        {p.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <NumberInput
                        value={amount || ""}
                        onChange={(e) =>
                          toggleUsage(p.id, Number(e.target.value) || 0)
                        }
                        step={1}
                        min={0}
                        placeholder="0"
                        className="w-24 text-right"
                      />
                      <span className="text-xs text-ink-500 whitespace-nowrap">
                        per product
                      </span>
                    </div>
                  </div>
                );
              })}
              {products.length === 0 && (
                <div className="text-sm text-ink-500">
                  Add products first to map usage.
                </div>
              )}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
