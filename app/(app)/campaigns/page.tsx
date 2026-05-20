"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  getCampaignStatus,
  summarizeCampaign,
} from "@/lib/calculations";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  FormGrid,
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
  Megaphone,
  Heart,
  Trophy,
  Star,
  Target,
  CalendarDays,
  Users,
  FileText,
} from "lucide-react";
import type { Campaign, CampaignStatus } from "@/lib/types";

type FormState = {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  donationPercent: number;
  goalRevenue: number;
  goalProfit: number;
  lessonsLearned: string;
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isoToDate(iso?: string): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function dateToIso(d: string): string {
  if (!d) return "";
  return new Date(d + "T00:00:00").toISOString();
}

export default function CampaignsPage() {
  const campaigns = useStore((s) => s.campaigns);
  const orders = useStore((s) => s.orders);
  const workspace = useStore((s) => s.workspace);
  const addCampaign = useStore((s) => s.addCampaign);
  const updateCampaign = useStore((s) => s.updateCampaign);
  const deleteCampaign = useStore((s) => s.deleteCampaign);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const defaultForm: FormState = useMemo(
    () => ({
      name: "",
      description: "",
      startDate: todayIso(),
      endDate: "",
      status: "planned",
      donationPercent: workspace.defaultDonationPercent ?? 0,
      goalRevenue: 0,
      goalProfit: 0,
      lessonsLearned: "",
    }),
    [workspace.defaultDonationPercent]
  );

  const [form, setForm] = useState<FormState>(defaultForm);

  const summaries = useMemo(
    () => campaigns.map((c) => summarizeCampaign(c, orders)),
    [campaigns, orders]
  );

  function openCreate() {
    setEditingId(null);
    setForm(defaultForm);
    setOpen(true);
  }

  function openEdit(c: Campaign) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      description: c.description ?? "",
      startDate: isoToDate(c.startDate),
      endDate: isoToDate(c.endDate),
      status: getCampaignStatus(c),
      donationPercent: c.donationPercent ?? 0,
      goalRevenue: c.goalRevenue ?? 0,
      goalProfit: c.goalProfit ?? 0,
      lessonsLearned: c.lessonsLearned ?? "",
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      startDate: dateToIso(form.startDate) || new Date().toISOString(),
      endDate: form.endDate ? dateToIso(form.endDate) : undefined,
      status: form.status,
      isActive: form.status === "active",
      donationPercent: form.donationPercent || undefined,
      goalRevenue: form.goalRevenue || undefined,
      goalProfit: form.goalProfit || undefined,
      lessonsLearned: form.lessonsLearned.trim() || undefined,
    };
    if (editingId) updateCampaign(editingId, payload);
    else addCampaign(payload);
    setOpen(false);
  }

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Campaigns"
        subtitle="Group orders into campaigns — booth events, charity weeks, fundraisers — and track real impact per project."
        action={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> New campaign
          </button>
        }
      />

      {campaigns.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-5 h-5" />}
          title="No campaigns yet"
          description="Create a campaign to start tracking goals, donations, and per-event reports."
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="w-4 h-4" /> New campaign
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {summaries.map(({ campaign: c, totals, bestSelling, mostProfitable, donationAmount, customerCount }) => {
            const status = getCampaignStatus(c);
            const revenuePct =
              c.goalRevenue && c.goalRevenue > 0
                ? Math.min(100, (totals.revenue / c.goalRevenue) * 100)
                : null;
            const profitPct =
              c.goalProfit && c.goalProfit > 0
                ? Math.min(100, (totals.profit / c.goalProfit) * 100)
                : null;
            const statusTone: "success" | "warning" | "info" | "neutral" =
              status === "active"
                ? "success"
                : status === "completed"
                ? "info"
                : "warning";
            return (
              <Card key={c.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-ink-900 truncate">
                        {c.name}
                      </h3>
                      <Badge tone={statusTone}>{status}</Badge>
                      {c.donationPercent ? (
                        <Badge tone="danger">
                          <Heart className="w-3 h-3" /> {c.donationPercent}% to charity
                        </Badge>
                      ) : null}
                    </div>
                    <div className="text-xs text-ink-500 mt-0.5 flex items-center gap-1">
                      <CalendarDays className="w-3 h-3" />
                      {formatDate(c.startDate)}
                      {c.endDate ? ` → ${formatDate(c.endDate)}` : " → ongoing"}
                    </div>
                    {c.description && (
                      <p className="text-sm text-ink-700 mt-2">{c.description}</p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(c)}
                      className="btn-ghost !p-2"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Delete \"" +
                              c.name +
                              "\"? Orders linked to this campaign stay in records but become unlinked."
                          )
                        )
                          deleteCampaign(c.id);
                      }}
                      className="btn-ghost !p-2 text-rose-600 hover:bg-rose-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  <KpiCell label="Revenue" value={formatCurrency(totals.revenue)} />
                  <KpiCell
                    label="Profit"
                    value={formatCurrency(totals.profit)}
                    tone={
                      totals.profit > 0
                        ? "text-emerald-600"
                        : totals.profit < 0
                        ? "text-rose-600"
                        : ""
                    }
                  />
                  <KpiCell label="Margin" value={formatPercent(totals.margin)} />
                  <KpiCell label="Orders" value={formatNumber(totals.orderCount)} />
                </div>

                {/* Goal progress */}
                {(revenuePct !== null || profitPct !== null) && (
                  <div className="mt-4 space-y-2">
                    {revenuePct !== null && (
                      <GoalBar
                        icon={<Target className="w-3.5 h-3.5" />}
                        label="Revenue goal"
                        achieved={totals.revenue}
                        goal={c.goalRevenue ?? 0}
                        pct={revenuePct}
                        tone="brand"
                      />
                    )}
                    {profitPct !== null && (
                      <GoalBar
                        icon={<Trophy className="w-3.5 h-3.5" />}
                        label="Profit goal"
                        achieved={totals.profit}
                        goal={c.goalProfit ?? 0}
                        pct={profitPct}
                        tone="success"
                      />
                    )}
                  </div>
                )}

                {/* Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4 text-xs">
                  <Highlight
                    icon={<Trophy className="w-3.5 h-3.5 text-amber-600" />}
                    label="Best-selling"
                    value={
                      bestSelling
                        ? bestSelling.productName + " (" + bestSelling.unitsSold + ")"
                        : "—"
                    }
                  />
                  <Highlight
                    icon={<Star className="w-3.5 h-3.5 text-emerald-600" />}
                    label="Most profitable"
                    value={
                      mostProfitable
                        ? mostProfitable.productName +
                          " · " +
                          formatCurrency(mostProfitable.profit)
                        : "—"
                    }
                  />
                  <Highlight
                    icon={<Users className="w-3.5 h-3.5 text-sky-600" />}
                    label="Customers"
                    value={String(customerCount)}
                  />
                </div>

                {/* Donation impact */}
                {donationAmount > 0 && (
                  <div className="mt-4 rounded-2xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2">
                    <Heart className="w-4 h-4 text-rose-600 mt-0.5" />
                    <div className="text-sm">
                      <div className="font-semibold text-ink-900">
                        {formatCurrency(donationAmount)} pledged
                      </div>
                      <div className="text-xs text-ink-700">
                        {c.donationPercent}% of {formatCurrency(totals.profit)}{" "}
                        campaign profit
                      </div>
                    </div>
                  </div>
                )}

                {/* Lessons learned */}
                {c.lessonsLearned && (
                  <div className="mt-4 pt-4 border-t border-ink-100">
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-500 mb-1">
                      Lessons learned
                    </div>
                    <p className="text-sm text-ink-700">{c.lessonsLearned}</p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-ink-100 flex items-center justify-between">
                  <Link
                    href={"/reports?campaign=" + c.id}
                    className="btn-secondary"
                  >
                    <FileText className="w-4 h-4" /> View report
                  </Link>
                  <span className="text-xs text-ink-500">
                    {totals.unitsSold} units sold
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit campaign" : "New campaign"}
        wide
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              form="campaign-form"
              className="btn-primary"
              disabled={!form.name.trim()}
            >
              {editingId ? "Save changes" : "Create campaign"}
            </button>
          </>
        }
      >
        <form id="campaign-form" onSubmit={handleSubmit} className="space-y-4">
          <FormGrid cols={2}>
            <Field label="Campaign name" className="sm:col-span-2">
              <TextInput
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Charity Sale Week"
                required
                autoFocus
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <TextArea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Booth at school courtyard during break for one week."
              />
            </Field>
            <Field label="Start date">
              <TextInput
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startDate: e.target.value }))
                }
              />
            </Field>
            <Field label="End date" hint="Leave empty for ongoing">
              <TextInput
                type="date"
                value={form.endDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, endDate: e.target.value }))
                }
              />
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as CampaignStatus,
                  }))
                }
              >
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </Select>
            </Field>
            <Field
              label="Donation pledge (% of profit)"
              hint="Default from Settings"
            >
              <NumberInput
                value={form.donationPercent || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    donationPercent: Math.max(
                      0,
                      Math.min(100, Number(e.target.value) || 0)
                    ),
                  }))
                }
                step={5}
                min={0}
                max={100}
              />
            </Field>
            <Field label="Revenue goal (₫)" hint="Optional">
              <NumberInput
                value={form.goalRevenue || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    goalRevenue: Number(e.target.value) || 0,
                  }))
                }
                step={50000}
                min={0}
              />
            </Field>
            <Field label="Profit goal (₫)" hint="Optional">
              <NumberInput
                value={form.goalProfit || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    goalProfit: Number(e.target.value) || 0,
                  }))
                }
                step={50000}
                min={0}
              />
            </Field>
            <Field label="Lessons learned" className="sm:col-span-2">
              <TextArea
                rows={3}
                value={form.lessonsLearned}
                onChange={(e) =>
                  setForm((f) => ({ ...f, lessonsLearned: e.target.value }))
                }
                placeholder="What worked, what didn't, and what to try next time."
              />
            </Field>
          </FormGrid>
        </form>
      </Modal>
    </div>
  );
}

function KpiCell({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl bg-ink-50 px-3 py-2">
      <div className="text-[11px] text-ink-500 uppercase tracking-wide font-semibold">
        {label}
      </div>
      <div className={"font-bold mt-0.5 " + (tone || "text-ink-900")}>
        {value}
      </div>
    </div>
  );
}

function GoalBar({
  icon,
  label,
  achieved,
  goal,
  pct,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  achieved: number;
  goal: number;
  pct: number;
  tone: "brand" | "success";
}) {
  const barColor = tone === "success" ? "bg-emerald-500" : "bg-brand-500";
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="inline-flex items-center gap-1 text-ink-700 font-medium">
          {icon} {label}
        </span>
        <span className="text-ink-600">
          {formatCurrency(achieved)} / {formatCurrency(goal)} ·{" "}
          <span className="font-semibold">{pct.toFixed(0)}%</span>
        </span>
      </div>
      <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
        <div
          className={"h-full " + barColor + " transition-all"}
          style={{ width: pct + "%" }}
        />
      </div>
    </div>
  );
}

function Highlight({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-ink-100 px-3 py-2">
      <div className="flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-ink-500">
        {icon} {label}
      </div>
      <div className="font-medium text-ink-900 truncate">{value}</div>
    </div>
  );
}
