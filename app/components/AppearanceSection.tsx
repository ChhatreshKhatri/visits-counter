"use client";

import { THEME_PRESETS } from "../lib/badgeConfig";
import { isHexColor } from "../lib/badgeUrl";
import type { BadgeColors } from "../types/badge";

interface AppearanceSectionProps {
  colors: BadgeColors;
  onColorChange: (key: keyof BadgeColors, value: string) => void;
  onApplyPreset: (colors: BadgeColors) => void;
  swap: number;
  onSwapChange: (swap: number) => void;
  swapColors: boolean;
  onSwapColorsChange: (swapColors: boolean) => void;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
}

const MAIN_COLOR_FIELDS: { key: keyof BadgeColors; label: string }[] = [
  { key: "labelBGColor", label: "Label Background" },
  { key: "countBGColor", label: "Count Background" },
  { key: "labelTextColor", label: "Label Text" },
  { key: "countTextColor", label: "Count Text" },
];

const SHADOW_COLOR_FIELDS: { key: keyof BadgeColors; label: string }[] = [
  { key: "shadowLabelColor", label: "Label Shadow" },
  { key: "shadowCountColor", label: "Count Shadow" },
];

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <input
          id={id}
          type="color"
          value={isHexColor(value) ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-md border border-neutral-300 dark:border-[#3F3F46] cursor-pointer bg-transparent overflow-hidden p-0.5"
        />
        <input
          type="text"
          aria-label={`${label} hex`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-24 rounded-md border border-neutral-300 dark:border-[#3F3F46] px-2 py-1 text-xs font-mono bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
        />
      </div>
    </div>
  );
}

export function AppearanceSection({
  colors,
  onColorChange,
  onApplyPreset,
  swap,
  onSwapChange,
  swapColors,
  onSwapColorsChange,
  opacity,
  onOpacityChange,
}: AppearanceSectionProps) {
  return (
    <section className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/60 dark:bg-[#27272A] p-5 space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
          2. Appearance &amp; Theme
        </h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={swap === 1}
              onChange={(e) => onSwapChange(e.target.checked ? 1 : 0)}
              className="rounded accent-sky-400 w-4 h-4"
            />
            Swap label &amp; count
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={swapColors}
              onChange={(e) => onSwapColorsChange(e.target.checked)}
              className="rounded accent-sky-400 w-4 h-4"
            />
            Swap background colors
          </label>
        </div>
      </div>

      <div>
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 block mb-2">Presets</span>
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((preset) => {
            const selected =
              colors.labelBGColor.toUpperCase() === preset.labelBGColor.toUpperCase() &&
              colors.countBGColor.toUpperCase() === preset.countBGColor.toUpperCase() &&
              colors.labelTextColor.toUpperCase() === preset.labelTextColor.toUpperCase() &&
              colors.countTextColor.toUpperCase() === preset.countTextColor.toUpperCase() &&
              colors.shadowLabelColor.toUpperCase() === preset.shadowLabelColor.toUpperCase() &&
              colors.shadowCountColor.toUpperCase() === preset.shadowCountColor.toUpperCase();

            return (
              <button
                key={preset.name}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onApplyPreset({
                    labelBGColor: preset.labelBGColor,
                    countBGColor: preset.countBGColor,
                    labelTextColor: preset.labelTextColor,
                    countTextColor: preset.countTextColor,
                    shadowLabelColor: preset.shadowLabelColor,
                    shadowCountColor: preset.shadowCountColor,
                  })
                }
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  selected
                    ? "border-sky-400 bg-sky-400/10"
                    : "border-neutral-300 dark:border-[#3F3F46] hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
                }`}
              >
                <span className="flex overflow-hidden rounded-full w-4 h-4 border border-black/10">
                  <span className="w-1/2 h-full" style={{ backgroundColor: preset.labelBGColor }} />
                  <span className="w-1/2 h-full" style={{ backgroundColor: preset.countBGColor }} />
                </span>
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MAIN_COLOR_FIELDS.map(({ key, label }) => (
          <ColorField
            key={key}
            id={key}
            label={label}
            value={colors[key]}
            onChange={(v) => onColorChange(key, v)}
          />
        ))}
      </div>

      <div className="pt-2 border-t border-neutral-200 dark:border-[#3F3F46] space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="opacity" className="text-sm font-medium">
            Text Shadow Opacity
          </label>
          <span className="text-xs font-mono text-neutral-600 dark:text-neutral-400">{opacity}%</span>
        </div>
        <input
          id="opacity"
          type="range"
          min={0}
          max={100}
          value={opacity}
          onChange={(e) => onOpacityChange(Number(e.target.value))}
          className="w-full accent-sky-400 cursor-pointer"
        />

        {opacity > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {SHADOW_COLOR_FIELDS.map(({ key, label }) => (
              <ColorField
                key={key}
                id={key}
                label={label}
                value={colors[key]}
                onChange={(v) => onColorChange(key, v)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
