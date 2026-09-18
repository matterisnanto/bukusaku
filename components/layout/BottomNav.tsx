"use client";

import React from "react";
import { LayoutDashboard, BarChart3, Mic, Brain, Calculator } from "lucide-react";

export type TabType = "beranda" | "laporan" | "suara" | "analisis" | "realita";

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const navItems = [
    { id: "beranda" as TabType, label: "Beranda", icon: LayoutDashboard },
    { id: "laporan" as TabType, label: "Laporan", icon: BarChart3 },
    { id: "suara" as TabType, label: "Mic", icon: Mic, isFloating: true },
    { id: "analisis" as TabType, label: "Analisis", icon: Brain },
    { id: "realita" as TabType, label: "Realita", icon: Calculator },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center bg-white/90 dark:bg-[#131823]/90 backdrop-blur-md border-t border-slate-200 dark:border-gray-800">
      <div className="w-full max-w-md flex items-center justify-around px-2 py-2 relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.isFloating) {
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center -mt-6 group focus:outline-none"
                aria-label="Mic Suara"
              >
                <div
                  className={`w-14 h-14 rounded-full bg-[#6C5CE7] flex items-center justify-center shadow-lg shadow-[#6C5CE7]/40 transition-transform duration-200 active:scale-95 group-hover:scale-105 ${
                    isActive ? "ring-4 ring-[#6C5CE7]/30" : ""
                  }`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span
                  className={`text-xs mt-1 font-medium transition-colors ${
                    isActive ? "text-[#6C5CE7]" : "text-gray-400 group-hover:text-gray-200"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="flex flex-col items-center py-1 px-3 rounded-lg transition-colors focus:outline-none"
            >
              <Icon
                className={`w-6 h-6 transition-colors ${
                  isActive ? "text-[#6C5CE7]" : "text-gray-400 hover:text-gray-200"
                }`}
              />
              <span
                className={`text-xs mt-1 font-medium transition-colors ${
                  isActive ? "text-[#6C5CE7]" : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
