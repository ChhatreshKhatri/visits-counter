"use client";

import type { SnippetTab } from "../types/badge";

interface EmbedCodeCardProps {
  snippetTab: SnippetTab;
  onTabChange: (tab: SnippetTab) => void;
  snippets: Record<SnippetTab, string>;
  copied: boolean;
  onCopy: () => void;
  isMulti: boolean;
  separateMode: boolean;
  onSeparateModeChange: (separate: boolean) => void;
}

const TABS: { id: SnippetTab; label: string }[] = [
  { id: "markdown", label: "Markdown" },
  { id: "html", label: "HTML" },
  { id: "url", label: "URL" },
];

export function EmbedCodeCard({
  snippetTab,
  onTabChange,
  snippets,
  copied,
  onCopy,
  isMulti,
  separateMode,
  onSeparateModeChange,
}: EmbedCodeCardProps) {
  const activeTabLabel = TABS.find((t) => t.id === snippetTab)?.label ?? "Code";

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/80 dark:bg-[#27272A] p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
          Embed Code
        </h2>
        <div className="flex rounded-md border border-neutral-300 dark:border-[#3F3F46] overflow-hidden text-xs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`px-2.5 py-1 transition cursor-pointer ${
                snippetTab === tab.id
                  ? "bg-sky-400 text-[#18181B] font-medium"
                  : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isMulti && (
        <div className="flex rounded-md border border-neutral-300 dark:border-[#3F3F46] overflow-hidden text-xs">
          <button
            type="button"
            onClick={() => onSeparateModeChange(false)}
            className={`flex-1 py-1.5 font-medium transition cursor-pointer ${
              !separateMode
                ? "bg-sky-400 text-[#18181B]"
                : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
            }`}
          >
            Single SVG
          </button>
          <button
            type="button"
            title="Outputs one badge per metric so they wrap naturally on mobile"
            onClick={() => onSeparateModeChange(true)}
            className={`flex-1 py-1.5 font-medium transition cursor-pointer ${
              separateMode
                ? "bg-sky-400 text-[#18181B]"
                : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
            }`}
          >
            Separate
          </button>
        </div>
      )}

      <pre className="rounded-lg bg-[#18181B] text-[#E4E4E7] p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
        {snippets[snippetTab]}
      </pre>

      <button
        type="button"
        onClick={onCopy}
        className={`w-full rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
          copied ? "bg-emerald-600 text-white" : "bg-sky-400 hover:bg-sky-300 text-[#18181B]"
        }`}
      >
        {copied ? "Copied to clipboard!" : `Copy ${activeTabLabel}`}
      </button>
    </div>
  );
}
