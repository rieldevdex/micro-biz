"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyPoint } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";

export function RevenueProfitChart({ data }: { data: DailyPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22a06b" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#22a06b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="prof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef0f4" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => d.slice(5)}
            tick={{ fontSize: 11, fill: "#8d97a8" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(v: number) =>
              v >= 1_000_000
                ? `${(v / 1_000_000).toFixed(1)}M`
                : v >= 1000
                ? `${Math.round(v / 1000)}k`
                : `${v}`
            }
            tick={{ fontSize: 11, fill: "#8d97a8" }}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #eef0f4",
              boxShadow: "0 8px 32px rgba(16,21,30,0.10)",
              fontSize: 12,
            }}
            formatter={(value, name) => [
              formatCurrency(Number(value) || 0),
              name === "revenue" ? "Revenue" : "Profit",
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#22a06b"
            strokeWidth={2}
            fill="url(#rev)"
          />
          <Area
            type="monotone"
            dataKey="profit"
            stroke="#0ea5e9"
            strokeWidth={2}
            fill="url(#prof)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
