"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  breakEvenQuantity,
  profitMargin,
  profitPerUnit,
  recommendedPrice,
} from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";
import {
  Card,
  Field,
  FormGrid,
  MarginBadge,
  NumberInput,
  PageHeader,
  SectionHeader,
  Select,
  TextInput,
} from "@/components/ui";
import {
  Plus,
  Trash2,
  Save,
  Calculator as CalcIcon,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import type { ProductCategory } from "@/lib/types";

/**
 * Calculator-only ingredient row.
 * `costPerUnit` is the cost of the material (e.g., 50đ per gram of sugar).
 * `quantityUsed` is how much of that material goes into ONE finished product.
 * Contribution = costPerUnit × quantityUsed.
 */
type IngredientRow = {
  id: string;
  name: string;
  costPerUnit: number;
  quantityUsed: number;
};

const PRESETS: {
  name: string;
  category: ProductCategory;
  emoji: string;
  rows: Omit<IngredientRow, "id">[];
  suggestedPrice: number;
}[] = [
  {
    name: "Kombucha trà đào",
    category: "drink",
    emoji: "🍵",
    suggestedPrice: 15000,
    rows: [
      { name: "Trà khô", costPerUnit: 50, quantityUsed: 6 },
      { name: "Đường", costPerUnit: 25, quantityUsed: 20 },
      { name: "Cup nhựa + nắp", costPerUnit: 2000, quantityUsed: 1 },
      { name: "Nhãn dán", costPerUnit: 500, quantityUsed: 1 },
      { name: "Đá + ống hút", costPerUnit: 1000, quantityUsed: 1 },
    ],
  },
  {
    name: "Trà chanh sả",
    category: "drink",
    emoji: "🍋",
    suggestedPrice: 12000,
    rows: [
      { name: "Trà + chanh + sả", costPerUnit: 1500, quantityUsed: 1 },
      { name: "Đường", costPerUnit: 500, quantityUsed: 1 },
      { name: "Cup nhựa", costPerUnit: 2000, quantityUsed: 1 },
      { name: "Khác (đá, ống hút)", costPerUnit: 500, quantityUsed: 1 },
    ],
  },
  {
    name: "Móc khóa handmade",
    category: "handmade",
    emoji: "🔑",
    suggestedPrice: 25000,
    rows: [
      { name: "Vải nỉ + phụ kiện", costPerUnit: 8000, quantityUsed: 1 },
      { name: "Móc khóa kim loại", costPerUnit: 4000, quantityUsed: 1 },
      { name: "Hạt charm trang trí", costPerUnit: 3000, quantityUsed: 1 },
      { name: "Bao bì + nhãn", costPerUnit: 2000, quantityUsed: 1 },
      { name: "Chỉ + keo", costPerUnit: 2000, quantityUsed: 1 },
    ],
  },
  {
    name: "Vòng tay handmade",
    category: "handmade",
    emoji: "💎",
    suggestedPrice: 20000,
    rows: [
      { name: "Dây vòng tay", costPerUnit: 3000, quantityUsed: 1 },
      { name: "Hạt charm", costPerUnit: 3000, quantityUsed: 1 },
      { name: "Khoá kim loại", costPerUnit: 1000, quantityUsed: 1 },
      { name: "Bao bì", costPerUnit: 1000, quantityUsed: 1 },
    ],
  },
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function rowsFromPreset(rows: Omit<IngredientRow, "id">[]): IngredientRow[] {
  return rows.map((r) => ({ ...r, id: uid() }));
}

export default function CalculatorPage() {
  const router = useRouter();
  const addProduct = useStore((s) => s.addProduct);

  const [name, setName] = useState(PRESETS[0].name);
  const [category, setCategory] = useState<ProductCategory>(PRESETS[0].category);
  const [emoji, setEmoji] = useState(PRESETS[0].emoji);
  const [sellingPrice, setSellingPrice] = useState<number>(PRESETS[0].suggestedPrice);
  const [desiredMargin, setDesiredMargin] = useState<number>(60);
  const [fixedCost, setFixedCost] = useState<number>(200000);
  const [rows, setRows] = useState<IngredientRow[]>(rowsFromPreset(PRESETS[0].rows));

  const totalUnitCost = useMemo(
    () =>
      rows.reduce(
        (sum, r) => sum + (Number(r.costPerUnit) || 0) * (Number(r.quantityUsed) || 0),
        0
      ),
    [rows]
  );
  const ppu = profitPerUnit({ sellingPrice, unitCost: totalUnitCost });
  const margin = profitMargin({ sellingPrice, unitCost: totalUnitCost });
  const recPrice = recommendedPrice(totalUnitCost, desiredMargin);
  const breakEven = breakEvenQuantity(fixedCost, ppu);

  function applyPreset(idx: number) {
    const p = PRESETS[idx];
    setName(p.name);
    setCategory(p.category);
    setEmoji(p.emoji);
    setSellingPrice(p.suggestedPrice);
    setRows(rowsFromPreset(p.rows));
  }

  function addRow() {
    setRows((r) => [...r, { id: uid(), name: "", costPerUnit: 0, quantityUsed: 1 }]);
  }
  function removeRow(id: string) {
    setRows((r) => r.filter((x) => x.id !== id));
  }
  function updateRow(id: string, patch: Partial<IngredientRow>) {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  function saveAsProduct() {
    if (!name.trim() || sellingPrice <= 0) return;
    const id = addProduct({
      name: name.trim(),
      category,
      sellingPrice,
      unitCost: Math.round(totalUnitCost),
      stockQuantity: 0,
      emoji,
      notes: "Created from Cost Calculator",
      isActive: true,
      ingredients: rows
        .filter((r) => r.name.trim())
        .map((r) => ({
          id: r.id,
          name: r.name.trim(),
          costPerUnit: Math.round((r.costPerUnit || 0) * (r.quantityUsed || 0)),
        })),
    });
    if (id) router.push("/products");
  }

  const tip = useMemo(() => {
    if (sellingPrice <= 0) return null;
    if (margin < 20)
      return {
        type: "danger",
        text: "Margin under 20%. Either trim ingredient cost or raise the price closer to the recommended level.",
      };
    if (sellingPrice < recPrice)
      return {
        type: "info",
        text:
          "Your price is below the recommended " +
          formatCurrency(recPrice) +
          " for a " +
          desiredMargin +
          "% target margin. You could charge more.",
      };
    if (margin >= 60)
      return {
        type: "success",
        text: "Excellent margin. Reinvest some profit into marketing or new product variants.",
      };
    return {
      type: "info",
      text: "Healthy margin. Consider testing a slight price increase or a bundle to push it higher.",
    };
  }, [margin, sellingPrice, recPrice, desiredMargin]);

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Cost Calculator"
        subtitle="Build a product from its real ingredients. See unit cost, margin, recommended price, and break-even — instantly."
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form */}
        <div className="xl:col-span-3 space-y-4">
          <Card>
            <SectionHeader
              title="Product"
              subtitle="Start from a sample student-business preset or build from scratch."
            />
            <div className="flex flex-wrap gap-2 mb-4">
              {PRESETS.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => applyPreset(i)}
                  className="chip bg-ink-100 text-ink-700 hover:bg-brand-50 hover:text-brand-700 transition"
                >
                  {p.emoji} {p.name}
                </button>
              ))}
            </div>
            <FormGrid cols={3}>
              <Field label="Product name" className="sm:col-span-2">
                <TextInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Trà chanh đá"
                />
              </Field>
              <Field label="Emoji">
                <TextInput
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  maxLength={4}
                />
              </Field>
              <Field label="Category">
                <Select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ProductCategory)
                  }
                >
                  <option value="drink">Drink</option>
                  <option value="food">Food</option>
                  <option value="handmade">Handmade</option>
                  <option value="merch">Merch</option>
                  <option value="service">Service</option>
                  <option value="other">Other</option>
                </Select>
              </Field>
              <Field label="Selling price (₫)">
                <NumberInput
                  value={sellingPrice || ""}
                  onChange={(e) => setSellingPrice(Number(e.target.value) || 0)}
                  step={500}
                  min={0}
                />
              </Field>
              <Field label="Desired margin">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={10}
                    max={85}
                    step={5}
                    value={desiredMargin}
                    onChange={(e) => setDesiredMargin(Number(e.target.value))}
                    className="flex-1 accent-brand-500"
                  />
                  <span className="font-semibold text-sm w-12 text-right">
                    {desiredMargin}%
                  </span>
                </div>
              </Field>
              <Field
                label="Fixed cost (₫)"
                hint="One-time cost: booth fee, materials, deposit"
              >
                <NumberInput
                  value={fixedCost || ""}
                  onChange={(e) => setFixedCost(Number(e.target.value) || 0)}
                  step={10000}
                  min={0}
                />
              </Field>
            </FormGrid>
          </Card>

          <Card>
            <SectionHeader
              title="Ingredients"
              subtitle="Cost-per-unit × quantity-per-product = contribution to total unit cost"
              action={
                <button onClick={addRow} className="btn-secondary">
                  <Plus className="w-4 h-4" /> Add ingredient
                </button>
              }
            />
            <div className="overflow-x-auto -mx-5">
              <table className="table-base">
                <thead>
                  <tr>
                    <th className="!pl-5">Ingredient</th>
                    <th>Cost / unit (₫)</th>
                    <th>Qty / product</th>
                    <th>Contribution</th>
                    <th className="!pr-5"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const contrib =
                      (Number(r.costPerUnit) || 0) *
                      (Number(r.quantityUsed) || 0);
                    return (
                      <tr key={r.id}>
                        <td className="!pl-5 min-w-[160px]">
                          <TextInput
                            value={r.name}
                            onChange={(e) =>
                              updateRow(r.id, { name: e.target.value })
                            }
                            placeholder="Trà khô"
                          />
                        </td>
                        <td className="min-w-[120px]">
                          <NumberInput
                            value={r.costPerUnit || ""}
                            onChange={(e) =>
                              updateRow(r.id, {
                                costPerUnit: Number(e.target.value) || 0,
                              })
                            }
                            step={100}
                            min={0}
                          />
                        </td>
                        <td className="min-w-[90px]">
                          <NumberInput
                            value={r.quantityUsed || ""}
                            onChange={(e) =>
                              updateRow(r.id, {
                                quantityUsed: Number(e.target.value) || 0,
                              })
                            }
                            step={1}
                            min={0}
                          />
                        </td>
                        <td className="font-semibold whitespace-nowrap">
                          {formatCurrency(contrib)}
                        </td>
                        <td className="!pr-5">
                          <button
                            onClick={() => removeRow(r.id)}
                            className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
                            aria-label="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={5} className="!pl-5 text-center text-ink-500 py-6">
                        No ingredients yet. Click <strong>Add ingredient</strong> to start.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="!pl-5 font-semibold" colSpan={3}>
                      Total unit cost
                    </td>
                    <td className="font-bold text-ink-900">
                      {formatCurrency(totalUnitCost)}
                    </td>
                    <td className="!pr-5" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </div>

        {/* Live results */}
        <div className="xl:col-span-2 space-y-4">
          <Card className="bg-gradient-to-br from-brand-500 to-brand-700 text-white border-brand-700">
            <div className="flex items-center gap-2 text-brand-100 text-xs font-semibold uppercase tracking-wider">
              <CalcIcon className="w-4 h-4" /> Live results
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <ResultBig
                label="Profit / unit"
                value={formatCurrency(ppu)}
                tone={ppu < 0 ? "danger" : "white"}
              />
              <ResultBig
                label="Margin"
                value={
                  sellingPrice > 0 ? formatPercent(margin) : "—"
                }
                tone={margin < 20 ? "danger" : "white"}
              />
              <ResultBig
                label="Recommended price"
                value={formatCurrency(recPrice)}
                hint={"For a " + desiredMargin + "% margin"}
              />
              <ResultBig
                label="Break-even"
                value={
                  isFinite(breakEven)
                    ? breakEven.toLocaleString("vi-VN") + " units"
                    : "—"
                }
                hint={"To cover " + formatCurrency(fixedCost) + " fixed cost"}
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-brand-100">Margin status</div>
              <div className="bg-white/15 rounded-full px-2 py-0.5">
                {sellingPrice > 0 ? (
                  <MarginBadge margin={margin} />
                ) : (
                  <span className="text-xs">Set price</span>
                )}
              </div>
            </div>
          </Card>

          {tip && (
            <Card>
              <div className="flex items-start gap-3">
                <div
                  className={
                    "w-9 h-9 rounded-xl grid place-items-center shrink-0 " +
                    (tip.type === "danger"
                      ? "bg-rose-100 text-rose-600"
                      : tip.type === "success"
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-sky-100 text-sky-600")
                  }
                >
                  {tip.type === "danger" ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Lightbulb className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                    Pricing assistant
                  </div>
                  <div className="font-medium text-ink-900 mt-0.5">{tip.text}</div>
                </div>
              </div>
            </Card>
          )}

          <Card>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-500 mb-3">
              Save this product
            </div>
            <div className="text-sm text-ink-600 mb-3">
              Adds <strong>{name || "your product"}</strong> to the catalog with{" "}
              {rows.filter((r) => r.name.trim()).length} ingredient
              {rows.filter((r) => r.name.trim()).length === 1 ? "" : "s"} and{" "}
              {formatCurrency(totalUnitCost)} unit cost.
            </div>
            <button
              onClick={saveAsProduct}
              disabled={!name.trim() || sellingPrice <= 0}
              className="btn-primary w-full"
            >
              <Save className="w-4 h-4" />
              Save as Product
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ResultBig({
  label,
  value,
  hint,
  tone = "white",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "white" | "danger";
}) {
  return (
    <div>
      <div className="text-xs text-brand-100 uppercase tracking-wide font-semibold">
        {label}
      </div>
      <div
        className={
          "text-2xl font-bold mt-1 " +
          (tone === "danger" ? "text-rose-200" : "text-white")
        }
      >
        {value}
      </div>
      {hint && (
        <div className="text-[11px] text-brand-100 mt-1 leading-tight">
          {hint}
        </div>
      )}
    </div>
  );
}
