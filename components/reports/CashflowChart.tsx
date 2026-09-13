"use client";

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const data = [
  { name: "Sen", income: 1200, expense: 450 },
  { name: "Sel", income: 800, expense: 600 },
  { name: "Rab", income: 1500, expense: 300 },
  { name: "Kam", income: 900, expense: 1100 },
  { name: "Jum", income: 2400, expense: 800 },
  { name: "Sab", income: 1800, expense: 950 },
  { name: "Min", income: 1100, expense: 400 },
];

export function CashflowChart() {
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
        <LineChart data={data}>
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
