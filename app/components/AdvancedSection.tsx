"use client";

import { useState } from "react";

interface AdvancedSectionProps {
  passKey: string;
  onPassKeyChange: (value: string) => void;
  setCountValue: string;
  onSetCountValueChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdvancedSection({
  passKey,
  onPassKeyChange,
  setCountValue,
  onSetCountValueChange,
  onSubmit,
}: AdvancedSectionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/60 dark:bg-[#27272A] overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-neutral-100/50 dark:hover:bg-[#3F3F46] transition"
      >
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
            3. Advanced: Set Initial Count
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Optional pass-key protected count override. Never included in your embed URL.
          </p>
        </div>
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
          {expanded ? "Hide" : "Show"}
        </span>
      </button>

      {expanded && (
        <form
          onSubmit={onSubmit}
          className="px-5 pb-5 space-y-4 border-t border-neutral-200 dark:border-[#3F3F46] pt-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="passKey" className="text-sm font-medium block mb-1">
                Pass Key
              </label>
              <input
                id="passKey"
                type="password"
                value={passKey}
                onChange={(e) => onPassKeyChange(e.target.value)}
                placeholder="Secret pass key"
                className="w-full rounded-lg border border-neutral-300 dark:border-[#3F3F46] px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label htmlFor="setCountValue" className="text-sm font-medium block mb-1">
                Set Count To
              </label>
              <input
                id="setCountValue"
                type="number"
                min={1}
                value={setCountValue}
                onChange={(e) => onSetCountValueChange(e.target.value)}
                placeholder="e.g. 500"
                className="w-full rounded-lg border border-neutral-300 dark:border-[#3F3F46] px-3 py-2 text-sm bg-transparent outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-sky-400 hover:bg-sky-300 text-[#18181B] px-4 py-2 text-sm font-semibold transition cursor-pointer"
          >
            Update Count
          </button>
        </form>
      )}
    </section>
  );
}
