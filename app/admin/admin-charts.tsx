"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface AdminChartsProps {
  revenueData: { date: string; revenue: number }[];
  ordersData: { date: string; orders: number }[];
  categoryData: { name: string; revenue: number; orders: number }[];
}

const TRAFFIC_DATA = [
  { name: "Direct", value: 40 },
  { name: "Organic Search", value: 30 },
  { name: "Social Media", value: 15 },
  { name: "Referrals", value: 10 },
  { name: "Email", value: 5 },
];

const TRAFFIC_COLORS = ["#1e293b", "#f59e0b", "#3b82f6", "#10b981", "#8b5cf6"];

function GlassTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/20 bg-white/80 backdrop-blur-lg shadow-xl px-4 py-3">
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-semibold text-slate-900">
          {entry.name}: {typeof entry.value === "number" && entry.dataKey === "revenue" ? `$${entry.value.toFixed(2)}` : entry.value}
        </p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/20 bg-white/80 backdrop-blur-lg shadow-xl px-4 py-3">
      <p className="text-sm font-semibold text-slate-900">
        {payload[0].name}: {payload[0].value}%
      </p>
    </div>
  );
}

function TrendBadge({ value, label }: { value: string; label: string }) {
  const isPositive = value.startsWith("+");
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md ${
          isPositive
            ? "text-emerald-700 bg-emerald-50"
            : "text-red-700 bg-red-50"
        }`}
      >
        {isPositive ? (
          <TrendingUp className="h-3 w-3" />
        ) : (
          <TrendingDown className="h-3 w-3" />
        )}
        {value}
      </span>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}

export function AdminCharts({
  revenueData,
  ordersData,
  categoryData,
}: AdminChartsProps) {
  const sortedCategories = [...categoryData]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Row 1: Revenue + Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Revenue Over Time</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Last 30 days</p>
            </div>
            <TrendBadge value="+12.5%" label="vs last period" />
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `$${v}`}
                    stroke="#94a3b8"
                    width={50}
                  />
                  <Tooltip content={<GlassTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f59e0b"
                    fill="url(#revenueGrad)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Orders Per Day</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Daily order volume</p>
            </div>
            <TrendBadge value="+8.3%" label="vs last period" />
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersData}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    stroke="#94a3b8"
                    width={30}
                  />
                  <Tooltip content={<GlassTooltip />} />
                  <Bar
                    dataKey="orders"
                    fill="#0f172a"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Traffic Sources + Category Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Traffic Sources</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Visitor acquisition breakdown</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={TRAFFIC_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {TRAFFIC_DATA.map((_, index) => (
                      <Cell key={index} fill={TRAFFIC_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    verticalAlign="middle"
                    align="right"
                    layout="vertical"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value: string) => (
                      <span className="text-xs text-slate-600">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Category Performance</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">Revenue by category</p>
            </div>
            <TrendBadge value="+18%" label="growth" />
          </CardHeader>
          <CardContent>
            <div className="h-72">
              {sortedCategories.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No category data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sortedCategories} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis
                      type="number"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => `$${v}`}
                      stroke="#94a3b8"
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      width={90}
                      stroke="#94a3b8"
                    />
                    <Tooltip content={<GlassTooltip />} />
                    <Bar
                      dataKey="revenue"
                      fill="#f59e0b"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
