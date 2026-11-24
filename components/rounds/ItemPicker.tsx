"use client";

import { GAME_ITEMS } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface ItemPickerProps {
  selected: ItemSlug | null;
  onSelect: (slug: ItemSlug) => void;
  disabled?: boolean;
}

export function ItemPicker({ selected, onSelect, disabled }: ItemPickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {GAME_ITEMS.map((item) => {
        const isSelected = selected === item.slug;
        return (
          <button
            key={item.slug}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item.slug)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-2 p-4 rounded-2xl",
              "border-2 transition-all duration-200",
              "bg-card hover:bg-white/5",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              isSelected
                ? "border-primary bg-primary/10 shadow-glow-primary scale-[1.02]"
                : "border-white/10 hover:border-white/20"
            )}
            style={
              isSelected
                ? { borderColor: item.color, boxShadow: `0 0 20px ${item.color}40` }
                : undefined
            }
          >
            {isSelected && (
              <div className="absolute top-2 left-2 rounded-full bg-primary p-0.5">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}
            <span className="text-4xl">{item.emoji}</span>
            <span
              className={cn(
                "text-sm font-bold transition-colors",
                isSelected ? "text-text-primary" : "text-text-secondary"
              )}
            >
              {item.nameAr}
            </span>
          </button>
        );
      })}
    </div>
  );
}