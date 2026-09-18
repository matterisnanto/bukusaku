"use client";

import React, { useMemo } from "react";
import { Sparkles, AlertTriangle, Bell, CheckCircle2, ShieldCheck } from "lucide-react";
import { generateInsights, type InsightLevel } from "@/lib/financialInsights";
import type { TransactionItem } from "@/lib/types/database";

interface AnalysisViewProps {
  transactions: TransactionItem[];
}

const LEVEL_STYLES: Record<
  InsightLevel,
  { icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  warning: {
    icon: AlertTriangle,
    color: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  },
  success: {
    icon: CheckCircle2,
    color: "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]",
  },
  info: {
    icon: Bell,
    color: "border-[#6C5CE7]/30 bg-[#6C5CE7]/10 text-[#6C5CE7]",
  },
};

const SCORE_THEME = {
  good: {
    text: "text-[#10B981]",
    badge: "bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]",
    bar: "bg-[#10B981]",
  },
  mid: {
    text: "text-amber-500",
    badge: "bg-amber-500/10 border-amber-500/30 text-amber-500",
    bar: "bg-amber-500",
  },
  low: {
    text: "text-[#EF4444]",
    badge: "bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]",
    bar: "bg-[#EF4444]",
  },
};

function themeFor(score: number) {
  if (score >= 60) return SCORE_THEME.good;
  if (score >= 40) return SCORE_THEME.mid;
  return SCORE_THEME.low;
}

export function AnalysisView({ transactions }: AnalysisViewProps) {
  const insights = useMemo(() => generateInsights(transactions), [transactions]);
  const { cards, score, scoreLabel, scoreDesc } = insights;
  const theme = themeFor(score);

  return (
    <div className="flex-1 px-4 py-5 space-y-5 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6C5CE7]" />
          <h1 className="text-base font-bold">Analisis Finansial AI</h1>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6C5CE7]/15 border border-[#6C5CE7]/30 text-[#6C5CE7] font-semibold">
          Auto-Insight
        </span>
      </div>

      {/* Health Indicator Card */}
      <div className="p-5 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-medium">Status Kesehatan Keuangan</p>
            <h2 className={`text-lg font-extrabold mt-0.5 ${theme.text}`}>
              {scoreLabel} (Skor {score}/100)
            </h2>
          </div>
          <div
            className={`w-10 h-10 rounded-full border flex items-center justify-center ${theme.badge}`}
          >
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${theme.bar}`} style={{ width: `${score}%` }} />
        </div>

        <p className="text-[11px] text-gray-400">{scoreDesc}</p>
      </div>

      {/* Alert Feed */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-gray-300">Pemberitahuan Cerdas</h3>
        <div className="space-y-2">
          {cards.map((item) => {
            const style = LEVEL_STYLES[item.level];
            const Icon = style.icon;
            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#131823] border border-gray-800 flex items-start gap-3"
              >
                <div className={`p-2 rounded-lg border shrink-0 mt-0.5 ${style.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
