"use client";

import clsx from "clsx";
import { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={clsx("card p-5", className)}>{children}</div>;
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3 mb-4">
      <div>
        <h2 className="text-xl font-bold text-ink-900">{title}</h2>
        {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-ink-500 mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="flex gap-2">{action}</div>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info" | "brand";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-ink-100 text-ink-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-800",
    danger: "bg-rose-100 text-rose-700",
    info: "bg-sky-100 text-sky-700",
    brand: "bg-brand-100 text-brand-700",
  };
  return <span className={clsx("chip", tones[tone])}>{children}</span>;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="card p-10 text-center">
      {icon && <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center">{icon}</div>}
      <h3 className="font-semibold text-ink-900">{title}</h3>
      {description && <p className="text-sm text-ink-500 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  delta?: string;
  hint?: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
  icon?: ReactNode;
}) {
  const tones: Record<string, string> = {
    neutral: "text-ink-700",
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-rose-600",
    brand: "text-brand-600",
  };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wide text-ink-500 font-semibold">
          {label}
        </div>
        {icon && (
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
            {icon}
          </div>
        )}
      </div>
      <div className={clsx("text-2xl font-bold mt-2", tones[tone])}>{value}</div>
      <div className="flex items-center gap-2 mt-1">
        {delta && (
          <span className="text-xs font-medium text-emerald-600">{delta}</span>
        )}
        {hint && <span className="text-xs text-ink-500">{hint}</span>}
      </div>
    </div>
  );
}

export function InsightCard({
  title,
  description,
  type = "info",
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  type?: "warning" | "tip" | "success" | "info";
  actionLabel?: string;
  onAction?: () => void;
}) {
  const styles: Record<string, { ring: string; bg: string; dot: string }> = {
    warning: { ring: "border-amber-200", bg: "bg-amber-50", dot: "bg-amber-500" },
    tip: { ring: "border-brand-200", bg: "bg-brand-50", dot: "bg-brand-500" },
    success: { ring: "border-emerald-200", bg: "bg-emerald-50", dot: "bg-emerald-500" },
    info: { ring: "border-sky-200", bg: "bg-sky-50", dot: "bg-sky-500" },
  };
  const s = styles[type];
  return (
    <div className={clsx("rounded-2xl p-4 border", s.ring, s.bg)}>
      <div className="flex items-start gap-3">
        <div className={clsx("mt-1.5 w-2 h-2 rounded-full", s.dot)} />
        <div className="flex-1">
          <div className="font-semibold text-ink-900">{title}</div>
          <div className="text-sm text-ink-700 mt-0.5">{description}</div>
          {actionLabel && (
            <button
              onClick={onAction}
              className="mt-2 text-sm font-medium text-ink-900 underline underline-offset-2 hover:text-brand-700"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50">
      <div
        className={clsx(
          "card w-full overflow-hidden",
          wide ? "max-w-3xl" : "max-w-lg"
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="text-ink-500 hover:text-ink-900">
            ✕
          </button>
        </div>
        <div className="px-5 py-4 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 px-5 py-3 border-t border-ink-100 bg-ink-50/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Form primitives ----------

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && !error && (
        <span className="block mt-1 text-[11px] text-ink-500">{hint}</span>
      )}
      {error && (
        <span className="block mt-1 text-[11px] text-rose-600">{error}</span>
      )}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx("input", props.className)} />;
}

export function NumberInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="number"
      inputMode="numeric"
      {...props}
      className={clsx("input", props.className)}
    />
  );
}

export function Select(
  props: SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }
) {
  return <select {...props} className={clsx("input", props.className)} />;
}

export function TextArea(
  props: TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  return <textarea {...props} className={clsx("input", props.className)} />;
}

export function FormGrid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  const gridCls =
    cols === 1
      ? "grid-cols-1"
      : cols === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return <div className={clsx("grid gap-4", gridCls)}>{children}</div>;
}

// ---------- Margin classification ----------

export type MarginTier = "weak" | "ok" | "healthy" | "excellent";

export function classifyMargin(margin: number): MarginTier {
  if (margin < 20) return "weak";
  if (margin < 35) return "ok";
  if (margin < 60) return "healthy";
  return "excellent";
}

export function MarginBadge({ margin }: { margin: number }) {
  const tier = classifyMargin(margin);
  const tones: Record<MarginTier, "danger" | "warning" | "success" | "brand"> = {
    weak: "danger",
    ok: "warning",
    healthy: "success",
    excellent: "brand",
  };
  const labels: Record<MarginTier, string> = {
    weak: "Weak",
    ok: "OK",
    healthy: "Healthy",
    excellent: "Excellent",
  };
  return (
    <Badge tone={tones[tier]}>
      {labels[tier]} · {margin.toFixed(1)}%
    </Badge>
  );
}
