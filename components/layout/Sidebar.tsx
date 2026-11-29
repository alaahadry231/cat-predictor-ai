"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Sparkles,
  BarChart3,
  Target,
  TrendingUp,
  Brain,
  Settings,
  Cat,
  Repeat,
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/rounds/new", label: "إدخال جولة", icon: PlusCircle },
  { href: "/rounds", label: "سجل الجولات", icon: History },
  { href: "/predictions", label: "التوقعات", icon: Sparkles },
  { href: "/analytics", label: "التحليلات", icon: BarChart3 },
  { href: "/items", label: "تحليل العناصر", icon: Target },
  { href: "/performance", label: "أداء التوقعات", icon: TrendingUp },
  { href: "/insights", label: "التحليل الذكي", icon: Brain },
  { href: "/settings", label: "الإعدادات", icon: Settings },
  { href: "/patterns", label: "الأنماط", icon: Repeat },
  { href: "/smart-insights", label: "التنبؤ الذكي", icon: Sparkles },
];

export interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col bg-secondary-background border-l border-white/10",
        className
      )}
    >
      {/* الهوية */}
      <div className="flex items-center gap-3 p-5 border-b border-white/10">
        <div className="rounded-xl bg-gradient-to-bl from-primary to-secondary p-2">
          <Cat className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-text-primary leading-tight">
            CAT PREDICTOR AI
          </h1>
          <p className="text-xs text-text-secondary">محلل القط اللعوب</p>
        </div>
      </div>

      {/* القائمة */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navigation.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "text-text-secondary hover:bg-white/5 hover:text-text-primary border border-transparent"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* تذييل */}
      <div className="p-4 border-t border-white/10">
        <p className="text-xs text-text-secondary text-center">
          الإصدار 1.0.0
        </p>
      </div>
    </aside>
  );
}