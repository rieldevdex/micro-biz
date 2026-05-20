"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Workspace } from "@/lib/types";
import {
  Card,
  Field,
  FormGrid,
  NumberInput,
  PageHeader,
  Select,
  TextArea,
  TextInput,
} from "@/components/ui";
import {
  Save,
  RotateCw,
  Settings as SettingsIcon,
  AlertTriangle,
  Check,
} from "lucide-react";

export default function SettingsPage() {
  const workspace = useStore((s) => s.workspace);
  const updateWorkspace = useStore((s) => s.updateWorkspace);
  const resetDemo = useStore((s) => s.resetDemo);

  // Use workspace identity as a remount key so that external changes (e.g.
  // after "Reset demo") force a fresh form. This replaces the need for a
  // setState-in-effect sync pattern.
  const formKey = [
    workspace.name,
    workspace.tagline ?? "",
    workspace.currency,
    workspace.defaultDonationPercent ?? 0,
    workspace.founderDescription ?? "",
  ].join("|");

  function handleReset() {
    if (
      confirm(
        "Reset demo data?\n\nThis will erase all products, inventory, orders, campaigns, and settings, then restore the original Vietnamese student-booth seed data. This cannot be undone."
      )
    ) {
      resetDemo();
    }
  }

  return (
    <div className="pb-20 lg:pb-8">
      <PageHeader
        title="Settings"
        subtitle="Workspace, defaults, and demo data controls."
      />

      <SettingsForm
        key={formKey}
        initial={workspace}
        onSave={(patch) => updateWorkspace(patch)}
      />

      {/* Danger zone */}
      <Card className="mt-8 max-w-3xl bg-rose-50 border-rose-200">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="font-semibold text-ink-900">Danger zone</h2>
            <p className="text-sm text-ink-700 mt-1">
              Reset all data and restore the original demo seed. Useful for
              demos, screenshots, or starting fresh. This erases every product,
              order, campaign, inventory item, and your settings.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary mt-3 !border-rose-300 !text-rose-700 hover:!bg-rose-100"
            >
              <RotateCw className="w-4 h-4" /> Reset demo data
            </button>
          </div>
        </div>
      </Card>

      {/* Future features */}
      <Card className="mt-6 max-w-3xl bg-ink-50 border-ink-100">
        <h2 className="font-semibold text-ink-900">Coming later</h2>
        <ul className="mt-2 text-sm text-ink-700 space-y-1 list-disc list-inside">
          <li>Real account login (Supabase auth)</li>
          <li>Multi-workspace / team collaboration</li>
          <li>PDF export with branded cover</li>
          <li>Real QR code generation for the public menu</li>
        </ul>
      </Card>
    </div>
  );
}

function SettingsForm({
  initial,
  onSave,
}: {
  initial: Workspace;
  onSave: (patch: Partial<Workspace>) => void;
}) {
  const [name, setName] = useState(initial.name);
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [currency, setCurrency] = useState<"VND" | "USD">(initial.currency);
  const [donationPct, setDonationPct] = useState<number>(
    initial.defaultDonationPercent ?? 0
  );
  const [founderDesc, setFounderDesc] = useState(
    initial.founderDescription ?? ""
  );
  const [savedAt, setSavedAt] = useState<number | null>(null);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      name: name.trim() || initial.name,
      tagline: tagline.trim() || undefined,
      currency,
      defaultDonationPercent: donationPct || undefined,
      founderDescription: founderDesc.trim() || undefined,
    });
    setSavedAt(Date.now());
    setTimeout(() => setSavedAt(null), 2500);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
        {/* Workspace */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <SettingsIcon className="w-4 h-4 text-ink-600" />
            <h2 className="font-semibold text-ink-900">Workspace</h2>
          </div>
          <FormGrid cols={2}>
            <Field label="Workspace name" className="sm:col-span-2">
              <TextInput
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Lớp 11A2 — Charity Booth"
                required
              />
            </Field>
            <Field label="Tagline" className="sm:col-span-2" hint="One-liner shown on landing page and menu">
              <TextInput
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="A student business with heart"
              />
            </Field>
            <Field label="Currency display">
              <Select
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as "VND" | "USD")
                }
              >
                <option value="VND">VND (₫)</option>
                <option value="USD">USD ($)</option>
              </Select>
            </Field>
            <Field
              label="Default donation pledge (%)"
              hint="Pre-fills new campaigns"
            >
              <NumberInput
                value={donationPct || ""}
                onChange={(e) =>
                  setDonationPct(
                    Math.max(0, Math.min(100, Number(e.target.value) || 0))
                  )
                }
                step={5}
                min={0}
                max={100}
              />
            </Field>
          </FormGrid>
        </Card>

        {/* Project description */}
        <Card>
          <h2 className="font-semibold text-ink-900 mb-1">
            Founder / project description
          </h2>
          <p className="text-sm text-ink-600 mb-3">
            Used on campaign reports and the landing page. Tell scholarship
            reviewers who you are and what you&apos;re building.
          </p>
          <TextArea
            rows={5}
            value={founderDesc}
            onChange={(e) => setFounderDesc(e.target.value)}
            placeholder="We are a Grade 11 student team running a charity booth at school. We sell drinks and handmade items, and pledge half of our profit to support children in remote highland communities."
          />
        </Card>

        {/* Save bar */}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" /> Save settings
          </button>
          {savedAt && (
            <span className="inline-flex items-center gap-1 text-sm text-emerald-700 font-medium">
              <Check className="w-4 h-4" /> Saved
            </span>
          )}
        </div>
    </form>
  );
}
