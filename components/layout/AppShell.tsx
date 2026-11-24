"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { cn } from "@/lib/utils";

export interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export function AppShell({ children, title, description }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Sidebar - Desktop ثابت */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:block">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 right-0 animate-in slide-in-from-right">
            <Sidebar onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* المحتوى */}
      <div className={cn("lg:pr-64")}>
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
          description={description}
        />
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}