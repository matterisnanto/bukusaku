"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TransactionItem } from "@/lib/types/database";
import { aggregateChartData, ReportPeriod } from "@/lib/reportPeriod";

interface CashflowChartProps {
  data?: TransactionItem[];
  period?: ReportPeriod;
}

export function CashflowChart({ data = [], period = "Bulanan" }: CashflowChartProps) {
  const chartData = useMemo(() => aggregateChartData(data, period), [data, period]);

  return (
    <div className="w-full h-56 bg-[#131823] p-4 rounded-2xl border border-gray-800">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-300">Tren Alur Kas (Ribu Rp)</span>
        <div className="flex items-center gap-3 text-[10px]">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span className="text-gray-400">Masuk</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span className="text-gray-400">Keluar</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
          <XAxis dataKey="name" stroke="#6B7280" fontSize={10} tickLine={false} />
          <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0B0E14",
              borderColor: "#374151",
              borderRadius: "0.5rem",
              fontSize: "11px",
            }}
          />
          <Line
            type="monotone"
            dataKey="income"
            stroke="#10B981"
            strokeWidth={2}
            dot={{ r: 3, fill: "#10B981" }}
          />
          <Line
            type="monotone"
            dataKey="expense"
            stroke="#EF4444"
            strokeWidth={2}
            dot={{ r: 3, fill: "#EF4444" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
