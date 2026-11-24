"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { Round } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Activity } from "lucide-react";

export function TrendLineChart({ rounds }: { rounds: Round[] }) {
  // نبني بيانات تراكمية: لكل جولة، كم مرة ظهر كل عنصر من البداية
  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);

  const data = sorted.map((r, idx) => {
    const upTo = sorted.slice(0, idx + 1);
    const counts: Record<string, number> = {};
    for (const rr of upTo) {
      counts[rr.itemSlug] = (counts[rr.itemSlug] ?? 0) + 1;
    }
    return {
      round: `#${r.roundNumber}`,
      ...counts,
    };
  });

  // نعرض فقط أعلى 3 عناصر (لتجنب الازدحام)
  const totalCounts: Record<string, number> = {};
  for (const r of rounds) {
    totalCounts[r.itemSlug] = (totalCounts[r.itemSlug] ?? 0) + 1;
  }
  const top3 = Object.entries(totalCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([slug]) => slug);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-accent" />
          تطور التكرار (Line Chart) — أعلى 3 عناصر
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis
                dataKey="round"
                stroke="#94A3B8"
                style={{ fontSize: "10px" }}
              />
              <YAxis stroke="#94A3B8" style={{ fontSize: "11px" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#151D30",
                  border: "1px solid #ffffff20",
                  borderRadius: "8px",
                  color: "#F8FAFC",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "11px", color: "#94A3B8" }}
                formatter={(slug) =>
                  ITEMS_BY_SLUG[slug as keyof typeof ITEMS_BY_SLUG]?.nameAr ?? slug
                }
              />
              {top3.map((slug) => {
                const item = ITEMS_BY_SLUG[slug as keyof typeof ITEMS_BY_SLUG];
                return (
                  <Line
                    key={slug}
                    type="monotone"
                    dataKey={slug}
                    stroke={item.color}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}