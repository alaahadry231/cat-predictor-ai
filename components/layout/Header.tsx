"use client";

import { Menu, PlusCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export interface HeaderProps {
  onMenuClick: () => void;
  title?: string;
  description?: string;
}

export function Header({ onMenuClick, title, description }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-background/80 backdrop-blur-md px-4 sm:px-6 py-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* زر فتح القائمة على الموبايل */}
        <button
          onClick={onMenuClick}
          className="lg:hidden rounded-lg p-2 text-text-secondary hover:bg-white/5 hover:text-text-primary transition-colors"
          aria-label="فتح القائمة"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          {title && (
            <h1 className="text-base sm:text-lg font-bold text-text-primary truncate">
              {title}
            </h1>
          )}
          {description && (
            <p className="text-xs sm:text-sm text-text-secondary truncate">
              {description}
            </p>
          )}
        </div>
      </div>

      <Link href="/rounds/new">
        <Button size="sm" className="shrink-0">
          <PlusCircle className="h-4 w-4" />
          <span className="hidden sm:inline">جولة جديدة</span>
        </Button>
      </Link>
    </header>
  );
}