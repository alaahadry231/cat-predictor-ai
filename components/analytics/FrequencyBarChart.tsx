"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemFrequency } from "@/lib/analytics/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { BarChart3 } from "lucide-react";

export function FrequencyBarChart({ frequency }: { frequency: ItemFrequency[] }) {
  const data = frequency.map((f) => {
    const item = ITEMS_BY_SLUG[f.slug];
    return {
      name: item.nameAr,
      count: f.count,
      percentage: Number(f.percentage.toFixed(1)),
      color: item.color,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          تكرار العناصر (Bar Chart)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis
                dataKey="name"
                stroke="#94A3B8"
                style={{ fontSize: "11px" }}
              />
              <YAxis stroke="#94A3B8" style={{ fontSize: "11px" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#151D30",
                  border: "1px solid #ffffff20",
                  borderRadius: "8px",
                  color: "#F8FAFC",
                }}
                formatter={(value) => [`${value ?? 0} ظهور`, "العدد"]}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}