import { BADGE_DEFAULTS, METRIC_META } from "./badgeConfig";
import type { BadgeUrlOptions, SnippetTab } from "../types/badge";

export const generateSlug = (): string =>
  `proj-${Math.random().toString(36).slice(2, 8)}`;

export const isValidUniqueId = (id: string): boolean => {
  const trimmed = id.trim();
  return trimmed.length > 0 && /^[a-zA-Z0-9._-]+$/.test(trimmed);
};

export const isDefaultUniqueId = (id: string): boolean => {
  const trimmed = id.trim();
  return trimmed === "my-project" || trimmed === "uniqueID";
};

export const isHexColor = (value: string): boolean =>
  /^#[0-9a-fA-F]{6}$/.test(value);

// Build short, clean embed URL omitting default query parameters
export function buildBadgeUrl(options: BadgeUrlOptions): string {
  const { origin, uniqueID, metrics, layout = BADGE_DEFAULTS.layout, labels, format, compact = false, style, swap, swapColors, opacity, colors } = options;
  const cleanId = encodeURIComponent(uniqueID.trim() || "my-project");
  const params = new URLSearchParams();
  const isMulti = metrics.length > 1;
  const primaryMetric = metrics[0] ?? "total";

  if (!(metrics.length === 1 && primaryMetric === "total")) {
    params.set("metric", metrics.join(","));
  }
  if (layout !== BADGE_DEFAULTS.layout) params.set("layout", layout);
  for (const metric of metrics) {
    const metricLabel = labels[metric].trim();
    if (metricLabel && metricLabel !== METRIC_META[metric].defaultLabel) {
      params.set(isMulti ? `label_${metric}` : "label", metricLabel);
    }
  }
  if (format !== "raw") params.set("format", format);
  if (compact) params.set("compact", "1");
  if (style !== "rounded") params.set("style", style);
  if (swap === 1) params.set("swap", "1");
  if (swapColors) params.set("swapColors", "1");
  if (opacity !== BADGE_DEFAULTS.opacity) params.set("shadowOpacity", String(opacity));

  if (colors.labelBGColor.toUpperCase() !== BADGE_DEFAULTS.labelBGColor.toUpperCase())
    params.set("labelBg", colors.labelBGColor.replace("#", ""));
  if (colors.countBGColor.toUpperCase() !== BADGE_DEFAULTS.countBGColor.toUpperCase())
    params.set("countBg", colors.countBGColor.replace("#", ""));
  if (colors.labelTextColor.toUpperCase() !== BADGE_DEFAULTS.labelTextColor.toUpperCase())
    params.set("labelColor", colors.labelTextColor.replace("#", ""));
  if (colors.countTextColor.toUpperCase() !== BADGE_DEFAULTS.countTextColor.toUpperCase())
    params.set("countColor", colors.countTextColor.replace("#", ""));
  if (opacity > 0 && colors.shadowLabelColor.toUpperCase() !== BADGE_DEFAULTS.shadowLabelColor.toUpperCase())
    params.set("labelShadow", colors.shadowLabelColor.replace("#", ""));
  if (opacity > 0 && colors.shadowCountColor.toUpperCase() !== BADGE_DEFAULTS.shadowCountColor.toUpperCase())
    params.set("countShadow", colors.shadowCountColor.replace("#", ""));

  const qs = params.toString();
  return `${origin}/${cleanId}${qs ? `?${qs}` : ""}`;
}

export function buildSnippets(
  badgeUrl: string,
  altText: string
): Record<SnippetTab, string> {
  return {
    markdown: `![${altText}](${badgeUrl})`,
    html: `<img src="${badgeUrl}" alt="${altText}" />`,
    url: badgeUrl,
  };
}

export function buildSeparateSnippets(
  options: Omit<BadgeUrlOptions, "layout">
): Record<SnippetTab, string> {
  const entries = options.metrics.map((metric) => {
    const label = options.labels[metric].trim() || METRIC_META[metric].defaultLabel;
    const url = buildBadgeUrl({ ...options, metrics: [metric] });
    return { label, url };
  });

  return {
    markdown: entries.map((e) => `![${e.label}](${e.url})`).join(" "),
    html: entries.map((e) => `<img src="${e.url}" alt="${e.label}" />`).join("\n"),
    url: entries.map((e) => e.url).join("\n"),
  };
}
