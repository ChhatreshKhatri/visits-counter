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
  onReorderMetrics: (nextOrder: MetricType[]) => void;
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
  onReorderMetrics,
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

  const moveMetric = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= metrics.length || fromIndex === toIndex) return;
    const next = [...metrics];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReorderMetrics(next);
  };

  return (
    <section className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/60 dark:bg-[#27272A] p-5 space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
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
              !isIdValid ? "border-red-500" : "border-neutral-300 dark:border-[#3F3F46]"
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
          <div className="flex rounded-lg border border-neutral-300 dark:border-[#3F3F46] overflow-hidden max-w-xs">
            {LAYOUT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout === opt.id}
                onClick={() => onLayoutChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  layout === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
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
          <span className="text-xs text-neutral-600 dark:text-neutral-400">{metrics.length} selected</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(METRIC_META) as MetricType[]).map((key) => {
            const active = metrics.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleMetric(key)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  active
                    ? "border-sky-400 bg-sky-400 text-[#18181B]"
                    : "border-neutral-300 dark:border-[#3F3F46] hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
                }`}
              >
                {key === "live" && (
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      active ? "bg-emerald-700" : "bg-emerald-500"
                    }`}
                  />
                )}
                {METRIC_META[key].name}
              </button>
            );
          })}
        </div>

        {isMulti ? (
          <div className="mt-3 space-y-1.5">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 block">
              Display order
            </span>
            <div className="flex flex-wrap gap-2">
              {metrics.map((metric, index) => (
                <div
                  key={metric}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 dark:border-[#3F3F46] bg-white/70 dark:bg-[#18181B] px-2.5 py-1 text-xs font-medium select-none"
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-400/20 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
                    {index + 1}
                  </span>
                  <span>{METRIC_META[metric].name}</span>
                  <div className="flex items-center gap-0.5 ml-0.5">
                    <button
                      type="button"
                      aria-label={`Move ${METRIC_META[metric].name} left`}
                      disabled={index === 0}
                      onClick={() => moveMetric(index, index - 1)}
                      className="px-1 rounded hover:bg-neutral-200 dark:hover:bg-[#3F3F46] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${METRIC_META[metric].name} right`}
                      disabled={index === metrics.length - 1}
                      onClick={() => moveMetric(index, index + 1)}
                      className="px-1 rounded hover:bg-neutral-200 dark:hover:bg-[#3F3F46] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5">
            {METRIC_META[primaryMetric].hint}
          </p>
        )}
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
                    className="text-xs text-neutral-600 dark:text-neutral-400 block mb-1"
                  >
                    {METRIC_META[metric].name}
                  </label>
                  <input
                    id={`label-${metric}`}
                    type="text"
                    value={labels[metric]}
                    onChange={(e) => onLabelChange(metric, e.target.value)}
                    placeholder={METRIC_META[metric].defaultLabel}
                    className="w-full rounded-lg border border-neutral-300 dark:border-[#3F3F46] px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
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
              className="w-full rounded-lg border border-neutral-300 dark:border-[#3F3F46] px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <span className="text-sm font-medium block mb-1.5">Number Format</span>
          <div className="flex rounded-lg border border-neutral-300 dark:border-[#3F3F46] overflow-hidden">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFormatChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  format === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-sm font-medium block mb-1.5">Badge Style</span>
          <div className="flex rounded-lg border border-neutral-300 dark:border-[#3F3F46] overflow-hidden">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onStyleChange(opt.id)}
                className={`flex-1 py-1.5 text-xs font-medium transition cursor-pointer ${
                  style === opt.id
                    ? "bg-sky-400 text-[#18181B]"
                    : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 rounded-lg border border-neutral-300 dark:border-[#3F3F46] px-3.5 py-2.5 cursor-pointer select-none transition hover:bg-neutral-50 dark:hover:bg-[#3F3F46]/40">
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-tight">Compact padding</span>
          <span className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            {compact
              ? `Tighter spacing (${layout === "card" ? (isMulti ? "42px" : "38px") : "18px"} tall)`
              : `Standard spacing (${layout === "card" ? (isMulti ? "60px" : "48px") : "20px"} tall)`}
          </span>
        </div>
        <span className="relative inline-flex shrink-0 items-center">
          <input
            type="checkbox"
            role="switch"
            aria-checked={compact}
            checked={compact}
            onChange={(e) => onCompactChange(e.target.checked)}
            className="peer sr-only"
          />
          <span className="h-5 w-9 rounded-full bg-neutral-300 dark:bg-neutral-600 transition-colors peer-checked:bg-sky-400 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white dark:peer-focus-visible:ring-offset-zinc-900" />
          <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
        </span>
      </label>
    </section>
  );
}
