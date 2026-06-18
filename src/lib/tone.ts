import type { BroochStatus, Difficulty } from "@/types";

export const difficultyTone: Record<
  Difficulty,
  { bar: string; text: string; bg: string; border: string }
> = {
  入门: {
    bar: "bg-mint",
    text: "text-mint-dark",
    bg: "bg-mint/15",
    border: "border-mint/40",
  },
  进阶: {
    bar: "bg-mustard",
    text: "text-mustard-dark",
    bg: "bg-mustard/15",
    border: "border-mustard/40",
  },
  挑战: {
    bar: "bg-clay",
    text: "text-clay-dark",
    bg: "bg-clay/15",
    border: "border-clay/40",
  },
};

export const statusTone: Record<
  BroochStatus,
  { dot: string; text: string; bg: string }
> = {
  待准备: {
    dot: "bg-cream-300",
    text: "text-cream-300",
    bg: "bg-cream-300/15",
  },
  待示范: {
    dot: "bg-mustard",
    text: "text-mustard",
    bg: "bg-mustard/15",
  },
  制作中: {
    dot: "bg-clay",
    text: "text-clay-light",
    bg: "bg-clay/15",
  },
  需协助: {
    dot: "bg-rose",
    text: "text-rose",
    bg: "bg-rose/15",
  },
  完成展示: {
    dot: "bg-mint",
    text: "text-mint",
    bg: "bg-mint/15",
  },
};

export function initials(name: string): string {
  if (!name) return "?";
  const trimmed = name.trim();
  if (/[\u4e00-\u9fa5]/.test(trimmed)) {
    return trimmed.slice(-2);
  }
  const parts = trimmed.split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}
