import type { BadgeFormat, BadgeLayout, BadgeStyle } from "../components/SvgBadge";

export type MetricType = "total" | "unique" | "today" | "live";
export type BackdropMode = "light" | "dark" | "checker";
export type SnippetTab = "markdown" | "html" | "url";

export interface BadgeColors {
  labelBGColor: string;
  countBGColor: string;
  labelTextColor: string;
  countTextColor: string;
  shadowLabelColor: string;
  shadowCountColor: string;
}

export interface ThemePreset extends BadgeColors {
  name: string;
}

export interface MetricMeta {
  name: string;
  defaultLabel: string;
  sampleValue: number;
  hint: string;
}

export interface BadgeUrlOptions {
  origin: string;
  uniqueID: string;
  metrics: MetricType[];
  layout?: BadgeLayout;
  labels: Record<MetricType, string>;
  format: BadgeFormat;
  compact?: boolean;
  style: BadgeStyle;
  swap: number;
  swapColors: boolean;
  opacity: number;
  colors: BadgeColors;
}
