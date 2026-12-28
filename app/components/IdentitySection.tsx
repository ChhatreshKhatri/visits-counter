"use client";

import type { BadgeFormat, BadgeLayout, BadgeStyle } from "./SvgBadge";
import { METRIC_META } from "../lib/badgeConfig";
import { generateSlug } from "../lib/badgeUrl";
import type { MetricType } from "../types/badge";

interface IdentitySectionProps {
  uniqueID: string;
  onUniqueIDChange: (value: string) => void;
  isIdValid: boolean;
  isDefaultId: boolean;
  labels: Record<MetricType, string>;
  onLabelChange: (metric: MetricType, value: string) => void;
  metrics: MetricType[];
  onToggleMetric: (metric: MetricType) => void;
  layout: BadgeLayout;
  onLayoutChange: (layout: BadgeLayout) => void;
  format: BadgeFormat;
  onFormatChange: (format: BadgeFormat) => void;
  compact: boolean;
  onCompactChange: (compact: boolean) => void;
  style: BadgeStyle;
  onStyleChange: (style: BadgeStyle) => void;
}

const FORMAT_OPTIONS: { id: BadgeFormat; label: string }[] = [
  { id: "raw", label: "12480" },
  { id: "comma", label: "12,480" },
  { id: "compact", label: "12.5K" },
];

const STYLE_OPTIONS: { id: BadgeStyle; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "flat", label: "Flat" },
  { id: "pill", label: "Pill" },
];

const LAYOUT_OPTIONS: { id: BadgeLayout; label: string }[] = [
  { id: "card", label: "Stats Card" },
  { id: "segments", label: "Segments" },
];

export function IdentitySection({
  uniqueID,
  onUniqueIDChange,
  isIdValid,
  isDefaultId,
  labels,
  onLabelChange,
  metrics,
  onToggleMetric,
  layout,
  onLayoutChange,
  format,
  onFormatChange,
  compact,
  onCompactChange,
  style,
  onStyleChange,
}: IdentitySectionProps) {
  const isMulti = metrics.length > 1;
  const primaryMetric = metrics[0] ?? "total";

  return (
    <section className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/60 dark:bg-[#27272A] p-5 space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
        1. Identity &amp; Metrics
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="uniqueID" className="text-sm font-medium">
              Unique ID
            </label>
            <button
              type="button"
              onClick={() => onUniqueIDChange(generateSlug())}
              className="text-xs text-sky-500 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Generate random
            </button>
          </div>
          <input
            id="uniqueID"
            type="text"
            value={uniqueID}
            onChange={(e) => onUniqueIDChange(e.target.value)}
            placeholder="my-awesome-repo"
            className={`w-full rounded-lg border px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400 ${
              !isIdValid ? "border-red-500" : "border-neutral-300 dark:border-neutral-700"
            }`}
          />
          {!isIdValid ? (
            <p className="text-xs text-red-500 mt-1">
              Use only letters, numbers, dots, underscores, or hyphens.
            </p>
          ) : isDefaultId ? (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
              Choose a unique ID so your counts don&apos;t collide with others.
            </p>
          ) : null}
        </div>

        <div>
          <span className="text-sm font-medium block mb-1.5">Badge Layout</span>
          <div className="flex rounded-lg border border-neutral-300 dark:border-neutral-700 overflow-hidden max-w-xs">
            {LAYOUT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout === opt.id}
                onClick={() => onLayoutChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  layout === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Metrics (select one or more)</span>
          <span className="text-xs text-neutral-500">{metrics.length} selected</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(METRIC_META) as MetricType[]).map((key) => {
            const orderIndex = metrics.indexOf(key);
            const active = orderIndex !== -1;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleMetric(key)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer flex items-center justify-center gap-1.5 relative ${
                  active
                    ? "border-sky-400 bg-sky-400 text-[#18181B]"
                    : "border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {key === "live" && (
                  <span className="inline-block w-2 h-2 rounded-full bg-green-400" />
                )}
                {METRIC_META[key].name}
                {isMulti && active && (
                  <span className="ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/25 text-[10px] font-bold">
                    {orderIndex + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
          {isMulti
            ? `Showing ${metrics.map((m) => METRIC_META[m].name).join(" + ")} in one badge.`
            : METRIC_META[primaryMetric].hint}
        </p>
      </div>

      <div className={isMulti ? "sm:col-span-2" : ""}>
        {isMulti ? (
          <>
            <span className="text-sm font-medium block mb-1.5">Segment Labels</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {metrics.map((metric) => (
                <div key={metric}>
                  <label
                    htmlFor={`label-${metric}`}
                    className="text-xs text-neutral-500 block mb-1"
                  >
                    {METRIC_META[metric].name}
                  </label>
                  <input
                    id={`label-${metric}`}
                    type="text"
                    value={labels[metric]}
                    onChange={(e) => onLabelChange(metric, e.target.value)}
                    placeholder={METRIC_META[metric].defaultLabel}
                    className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Customize the text shown for each selected metric.
            </p>
          </>
        ) : (
          <>
            <label htmlFor="label" className="text-sm font-medium block mb-1">
              Badge Label
            </label>
            <input
              id="label"
              type="text"
              value={labels[primaryMetric]}
              onChange={(e) => onLabelChange(primaryMetric, e.target.value)}
              placeholder={METRIC_META[primaryMetric].defaultLabel}
              className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <span className="text-sm font-medium block mb-1.5">Number Format</span>
          <div className="flex rounded-lg border border-neutral-300 dark:border-neutral-700 overflow-hidden">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFormatChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  format === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-sm font-medium block mb-1.5">Badge Style</span>
          <div className="flex rounded-lg border border-neutral-300 dark:border-neutral-700 overflow-hidden">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onStyleChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  style === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          checked={compact}
          onChange={(e) => onCompactChange(e.target.checked)}
          className="rounded accent-sky-400 w-4 h-4"
        />
        <span>
          Compact padding{" "}
          <span className="text-xs text-neutral-500">
            ({layout === "card" ? (isMulti ? "42px" : "38px") : "18px"} tall)
          </span>
        </span>
      </label>
    </section>
  );
}
