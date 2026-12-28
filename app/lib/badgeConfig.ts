import type { BadgeFormat, BadgeLayout, BadgeStyle } from "../components/SvgBadge";
import type { BackdropMode, MetricMeta, MetricType, ThemePreset } from "../types/badge";

export const BADGE_DEFAULTS = {
  metrics: ["total"] as MetricType[],
  layout: "card" as BadgeLayout,
  label: "Total",
  format: "compact" as BadgeFormat,
  compact: false,
  style: "rounded" as BadgeStyle,
  opacity: 30,
  swap: 0,
  swapColors: false,
  labelBGColor: "#18181B",
  countBGColor: "#27272A",
  labelTextColor: "#E4E4E7",
  countTextColor: "#38BDF8",
  shadowLabelColor: "#000000",
  shadowCountColor: "#000000",
};

export const METRIC_META: Record<MetricType, MetricMeta> = {
  total: {
    name: "Total",
    defaultLabel: "Total",
    sampleValue: 12480,
    hint: "Counts every non-bot page or README load.",
  },
  unique: {
    name: "Unique",
    defaultLabel: "Unique",
    sampleValue: 3420,
    hint: "All-time unique visitors using anonymous server-side hashes (optional ?vid= supported).",
  },
  today: {
    name: "Today",
    defaultLabel: "Today",
    sampleValue: 184,
    hint: "Total hits recorded today (UTC).",
  },
  live: {
    name: "Live",
    defaultLabel: "Live",
    sampleValue: 7,
    hint: "Anonymous badge requests in the last 5 minutes; static SVGs do not send repeat heartbeats while open.",
  },
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: "Dark",
    labelBGColor: "#18181B",
    countBGColor: "#27272A",
    labelTextColor: "#E4E4E7",
    countTextColor: "#38BDF8",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Minimal",
    labelBGColor: "#F1F5F9",
    countBGColor: "#CBD5E1",
    labelTextColor: "#0F172A",
    countTextColor: "#0F172A",
    shadowLabelColor: "#FFFFFF",
    shadowCountColor: "#000000",
  },
  {
    name: "Midnight",
    labelBGColor: "#0F172A",
    countBGColor: "#4F46E5",
    labelTextColor: "#F8FAFC",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Ocean",
    labelBGColor: "#082F49",
    countBGColor: "#0E7490",
    labelTextColor: "#F0F9FF",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Rose",
    labelBGColor: "#4C0519",
    countBGColor: "#BE123C",
    labelTextColor: "#FFF1F2",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Forest",
    labelBGColor: "#052E16",
    countBGColor: "#15803D",
    labelTextColor: "#F0FDF4",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Teal",
    labelBGColor: "#042F2E",
    countBGColor: "#0F766E",
    labelTextColor: "#F0FDFA",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Grape",
    labelBGColor: "#2E1065",
    countBGColor: "#6B21A8",
    labelTextColor: "#F5F3FF",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Classic",
    labelBGColor: "#484848",
    countBGColor: "#0369A1",
    labelTextColor: "#FFFFFF",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#000000",
  },
  {
    name: "Emerald",
    labelBGColor: "#334155",
    countBGColor: "#047857",
    labelTextColor: "#FFFFFF",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#064E3B",
  },
  {
    name: "Sunset",
    labelBGColor: "#2E1065",
    countBGColor: "#C2410C",
    labelTextColor: "#F5F3FF",
    countTextColor: "#FFFFFF",
    shadowLabelColor: "#000000",
    shadowCountColor: "#7C2D12",
  },
];

export const BACKDROP_CLASSES: Record<BackdropMode, string> = {
  light: "bg-white border-neutral-200",
  dark: "bg-zinc-900 border-zinc-800",
  checker:
    "border-zinc-300 dark:border-zinc-700 bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0]",
};

export const AUTO_BACKDROP_CLASS =
  "bg-white border-neutral-200 dark:bg-zinc-900 dark:border-zinc-800";
