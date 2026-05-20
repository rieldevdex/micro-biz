"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { aggregateOrders } from "@/lib/calculations";
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/lib/format";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  FormGrid,
  KpiCard,
  Modal,
  NumberInput,
  PageHeader,
  Select,
  TextArea,
  TextInput,
} from "@/components/ui";
import {
  Plus,
  Trash2,
  ShoppingCart,
  Receipt,
  Coins,
  TrendingUp,
  Filter,
} from "lucide-react";
import type {
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
} from "@/lib/types";
import clsx from "clsx";

const ORDER_STATUSES: { value: OrderStatus; label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }[] = [
  { value: "pending", label: "Pending", tone: "warning" },
  { value: "preparing", label: "Preparing", tone: "info" },
  { value: "ready", label: "Ready", tone: "info" },
  { value: "delivered", label: "Delivered", tone: "success" },
  { value: "cancelled", label: "Cancelled", tone: "danger" },
];
const PAYMENT_STATUSES: { value: PaymentStatus; label: string; tone: "neutral" | "warning" | "success" | "danger" }[] = [
  { value: "unpaid", label: "Unpaid", tone: "warning" },
  { value: "paid", label: "Paid", tone: "success" },
  { value: "refunded", label: "Refunded", tone: "danger" },
];

type LineDraft = { id: string; productId: string; quantity: number };
type FormState = {
  customerName: string;
  notes: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  lines: LineDraft[];
};

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

const emptyForm: FormState = {
  customerName: "",
  notes: "",
  orderStatus: "delivered",
  paymentStatus: "paid",
  lines: [{ id: uid(), productId: "", quantity: 1 }],
};

function orderRevenue(items: OrderItem[]) {
  return items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
}
function orderCost(items: OrderItem[]) {
  return items.reduce((s, it) => s + it.unitCost * it.quantity, 0);
}

export default function OrdersPage() {
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const addOrder = useStore((s) => s.addOrder);
  const updateOrder = useStore((s) => s.updateOrder);
  const deleteOrder = useStore((s) => s.deleteOrder);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  // Capture "now" once on mount so render stays pure across re-renders.
  // Page-load freshness is sufficient for this dashboard widget; reload to refresh.
  const [now] = useState(() => new Date());
  const startOfToday = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(),
    [now]
  );
  const startOfWeek = useMemo(
    () => now.getTime() - 7 * 24 * 60 * 60 * 1000,
    [now]
  );

  const filtered = useMemo(
    () => (filter === "all" ? orders : orders.filter((o) => o.orderStatus === filter)),
    [orders, filter]
  );

  // KPI strip
  const totals = useMemo(() => aggregateOrders(orders), [orders]);
  const today = useMemo(
    () =>
      aggregateOrders(
        orders.filter((o) => new Date(o.createdAt).getTime() >= startOfToday)
      ),
    [orders, startOfToday]
  );
  const week = useMemo(
    () =>
      aggregateOrders(
        orders.filter((o) => new Date(o.createdAt).getTime() >= startOfWeek)
      ),
    [orders, startOfWeek]
  );
  const pendingCount = orders.filter(
    (o) => o.orderStatus === "pending" || o.orderStatus === "preparing"
  ).length;

  // ---- Form helpers ----

  function openCreate() {
    setForm({ ...emptyForm, lines: [{ id: uid(), productId: "", quantity: 1 }] });
    setOpen(true);
  }

  function addLine() {
    setForm((f) => ({
      ...f,
      lines: [...f.lines, { id: uid(), productId: "", quantity: 1 }],
    }));
  }
  function removeLine(id: string) {
    setForm((f) => ({ ...f, lines: f.lines.filter((l) => l.id !== id) }));
  }
  function updateLine(id: string, patch: Partial<LineDraft>) {
    setForm((f) => ({
      ...f,
      lines: f.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }

  const draftItems: OrderItem[] = useMemo(() => {
    return form.lines
      .map((l) => {
        const p = products.find((x) => x.id === l.productId);
        if (!p || l.quantity <= 0) return null;
        return {
          productId: p.id,
          productName: p.name,
          quantity: l.quantity,
          unitPrice: p.sellingPrice,
          unitCost: p.unitCost,
        } as OrderItem;
      })
      .filter((x): x is OrderItem => x !== null);
  }, [form.lines, products]);

  const draftRevenue = orderRevenue(draftItems);
  const draftCost = orderCost(draftItems);
  const draftProfit = draftRevenue - draftCost;
  const valid = draftItems.length > 0 && draftItems.every((i) => i.quantity > 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    addOrder({
      customerName: form.customerName.trim() || undefined,
      notes: form.notes.trim() || undefined,
      orderStatus: form.orderStatus,
      paymentStatus: form.paymentStatus,
      items: draftItems,
    });
    setOpen(false);
  }

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Orders"
        subtitle="Log every booth sale. Revenue, cost, profit, and the dashboard update automatically."
        action={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> New order
          </button>
        }
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <KpiCard
          label="Today"
          value={formatCurrency(today.revenue)}
          hint={`${today.orderCount} orders · ${formatCurrency(today.profit)} profit`}
          icon={<ShoppingCart className="w-4 h-4" />}
        />
        <KpiCard
          label="Last 7 days"
          value={formatCurrency(week.revenue)}
          hint={`${week.orderCount} orders · ${formatCurrency(week.profit)} profit`}
          tone="brand"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <KpiCard
          label="All-time revenue"
          value={formatCurrency(totals.revenue)}
          hint={`${totals.unitsSold} units across ${totals.orderCount} orders`}
          icon={<Receipt className="w-4 h-4" />}
        />
        <KpiCard
          label="Pending"
          value={pendingCount.toString()}
          hint="Pending or preparing"
          tone={pendingCount > 0 ? "warning" : "success"}
          icon={<Coins className="w-4 h-4" />}
        />
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="inline-flex items-center gap-1 text-xs text-ink-500">
          <Filter className="w-3.5 h-3.5" /> Filter:
        </span>
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
          All ({orders.length})
        </FilterPill>
        {ORDER_STATUSES.map((s) => {
          const count = orders.filter((o) => o.orderStatus === s.value).length;
          if (count === 0 && filter !== s.value) return null;
          return (
            <FilterPill
              key={s.value}
              active={filter === s.value}
              onClick={() => setFilter(s.value)}
            >
              {s.label} ({count})
            </FilterPill>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-5 h-5" />}
          title={
            filter === "all"
              ? "No orders yet"
              : "No orders match this filter"
          }
          description={
            filter === "all"
              ? "Log your first booth sale to see it ripple through the dashboard."
              : "Switch the filter or create a new order."
          }
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="w-4 h-4" /> New order
            </button>
          }
        />
      ) : (
        <Card>
          <div className="overflow-x-auto -mx-5">
            <table className="table-base">
              <thead>
                <tr>
                  <th className="!pl-5">Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="!pr-5"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const rev = orderRevenue(o.items);
                  const cost = orderCost(o.items);
                  const profit = rev - cost;
                  const itemsSummary = o.items
                    .map((i) => `${i.quantity}× ${i.productName}`)
                    .join(", ");
                  const statusMeta = ORDER_STATUSES.find(
                    (s) => s.value === o.orderStatus
                  )!;
                  const payMeta = PAYMENT_STATUSES.find(
                    (s) => s.value === o.paymentStatus
                  )!;
                  return (
                    <tr key={o.id}>
                      <td className="!pl-5 whitespace-nowrap text-ink-700">
                        {formatDateTime(o.createdAt)}
                      </td>
                      <td className="font-medium">
                        {o.customerName || (
                          <span className="text-ink-400 italic">walk-in</span>
                        )}
                      </td>
                      <td className="text-ink-700 max-w-[260px]">
                        <div className="line-clamp-2">{itemsSummary}</div>
                      </td>
                      <td className="font-semibold whitespace-nowrap">
                        {formatCurrency(rev)}
                      </td>
                      <td
                        className={clsx(
                          "font-semibold whitespace-nowrap",
                          profit > 0
                            ? "text-emerald-600"
                            : profit < 0
                            ? "text-rose-600"
                            : "text-ink-700"
                        )}
                      >
                        {formatCurrency(profit)}
                      </td>
                      <td>
                        <select
                          value={o.orderStatus}
                          onChange={(e) =>
                            updateOrder(o.id, {
                              orderStatus: e.target.value as OrderStatus,
                            })
                          }
                          className="input !py-1 !text-xs !w-auto"
                          title="Change status"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                        {o.orderStatus === "cancelled" && (
                          <Badge tone={statusMeta.tone}>cancelled</Badge>
                        )}
                      </td>
                      <td>
                        <select
                          value={o.paymentStatus}
                          onChange={(e) =>
                            updateOrder(o.id, {
                              paymentStatus: e.target.value as PaymentStatus,
                            })
                          }
                          className={clsx(
                            "input !py-1 !text-xs !w-auto",
                            payMeta.tone === "success" &&
                              "!bg-emerald-50 !border-emerald-200",
                            payMeta.tone === "warning" &&
                              "!bg-amber-50 !border-amber-200",
                            payMeta.tone === "danger" &&
                              "!bg-rose-50 !border-rose-200"
                          )}
                          title="Change payment"
                        >
                          {PAYMENT_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="!pr-5">
                        <button
                          onClick={() => {
                            if (confirm("Delete this order?")) deleteOrder(o.id);
                          }}
                          className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
        title="New order"
        wide
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              form="order-form"
              className="btn-primary"
              disabled={!valid}
            >
              Add order
            </button>
          </>
        }
      >
        <form id="order-form" onSubmit={handleSubmit} className="space-y-4">
          <FormGrid cols={2}>
            <Field label="Customer name" hint="Optional — leave blank for walk-in">
              <TextInput
                value={form.customerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerName: e.target.value }))
                }
                placeholder="Cô Hằng"
              />
            </Field>
            <Field label="Order status">
              <Select
                value={form.orderStatus}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    orderStatus: e.target.value as OrderStatus,
                  }))
                }
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Payment">
              <Select
                value={form.paymentStatus}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    paymentStatus: e.target.value as PaymentStatus,
                  }))
                }
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          </FormGrid>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Items
              </span>
              <button
                type="button"
                onClick={addLine}
                className="btn-secondary !px-3 !py-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add line
              </button>
            </div>
            <div className="space-y-2">
              {form.lines.map((l) => {
                const p = products.find((x) => x.id === l.productId);
                const lineRev = p ? p.sellingPrice * l.quantity : 0;
                const lineProfit = p
                  ? (p.sellingPrice - p.unitCost) * l.quantity
                  : 0;
                return (
                  <LineRow
                    key={l.id}
                    line={l}
                    products={products}
                    selected={p}
                    rev={lineRev}
                    profit={lineProfit}
                    onChange={(patch) => updateLine(l.id, patch)}
                    onRemove={() => removeLine(l.id)}
                    canRemove={form.lines.length > 1}
                  />
                );
              })}
            </div>
          </div>

          {/* Totals preview */}
          <div className="rounded-2xl bg-ink-50 border border-ink-100 p-4 grid grid-cols-3 gap-3 text-sm">
            <Total label="Revenue" value={formatCurrency(draftRevenue)} />
            <Total label="Cost" value={formatCurrency(draftCost)} />
            <Total
              label="Profit"
              value={formatCurrency(draftProfit)}
              tone={
                draftProfit > 0
                  ? "text-emerald-600"
                  : draftProfit < 0
                  ? "text-rose-600"
                  : ""
              }
            />
          </div>
          <Field label="Internal notes">
            <TextArea
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              placeholder="Optional"
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}

function LineRow({
  line,
  products,
  selected,
  rev,
  profit,
  onChange,
  onRemove,
  canRemove,
}: {
  line: LineDraft;
  products: Product[];
  selected: Product | undefined;
  rev: number;
  profit: number;
  onChange: (patch: Partial<LineDraft>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <div className="grid grid-cols-12 gap-2 items-center bg-white rounded-xl border border-ink-100 px-3 py-2">
      <div className="col-span-12 sm:col-span-6">
        <Select
          value={line.productId}
          onChange={(e) => onChange({ productId: e.target.value })}
        >
          <option value="">Choose product…</option>
          {products
            .filter((p) => p.isActive)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.emoji ? p.emoji + " " : ""}
                {p.name} — {formatNumber(p.sellingPrice)}₫
              </option>
            ))}
        </Select>
      </div>
      <div className="col-span-4 sm:col-span-2">
        <NumberInput
          value={line.quantity || ""}
          onChange={(e) =>
            onChange({ quantity: Math.max(0, Math.floor(Number(e.target.value) || 0)) })
          }
          step={1}
          min={0}
          placeholder="Qty"
        />
      </div>
      <div className="col-span-4 sm:col-span-2 text-sm text-right">
        <div className="font-semibold">{formatCurrency(rev)}</div>
        <div className="text-xs text-emerald-600">+{formatCurrency(profit)}</div>
      </div>
      <div className="col-span-4 sm:col-span-2 flex justify-end">
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
            aria-label="Remove line"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        {!selected && line.productId === "" && (
          <span className="text-[11px] text-ink-400 self-center">pick item</span>
        )}
      </div>
    </div>
  );
}

function FilterPill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "chip transition",
        active
          ? "bg-brand-500 text-white"
          : "bg-ink-100 text-ink-700 hover:bg-ink-200"
      )}
    >
      {children}
    </button>
  );
}

function Total({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div>
      <div className="text-xs text-ink-500 uppercase tracking-wide font-semibold">
        {label}
      </div>
      <div className={clsx("font-bold mt-0.5", tone || "text-ink-900")}>
        {value}
      </div>
    </div>
  );
}
