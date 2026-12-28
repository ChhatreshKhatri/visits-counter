"use client";

import { useEffect, useRef, useState } from "react";
import { AUTO_BACKDROP_CLASS, BACKDROP_CLASSES } from "../lib/badgeConfig";
import type { BackdropMode } from "../types/badge";

interface BadgePreviewCardProps {
  previewSvg: string;
  sampleValue: number;
  backdrop: BackdropMode | null;
  onBackdropChange: (mode: BackdropMode | null) => void;
  livePreviewUrl: string | null;
  livePreviewStale: boolean;
  checkingLive: boolean;
  canCheckLive: boolean;
  onCheckLive: () => void;
  statusMessage: string | null;
  statusError: boolean;
  isCard?: boolean;
  compact?: boolean;
  isSingleMetric?: boolean;
}

const BACKDROP_MODES: BackdropMode[] = ["dark", "light", "checker"];

export function BadgePreviewCard({
  previewSvg,
  sampleValue,
  backdrop,
  onBackdropChange,
  livePreviewUrl,
  livePreviewStale,
  checkingLive,
  canCheckLive,
  onCheckLive,
  statusMessage,
  statusError,
  isCard = false,
  compact = false,
  isSingleMetric = false,
}: BadgePreviewCardProps) {
  const previewCanvasRef = useRef<HTMLDivElement>(null);
  const [previewGeometry, setPreviewGeometry] = useState({ scale: 1, height: 60 });

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const svg = canvas?.querySelector("svg");
    if (!canvas || !svg) return;

    const svgWidth = Number(svg.getAttribute("width"));
    const svgHeight = Number(svg.getAttribute("height"));
    if (!Number.isFinite(svgWidth) || svgWidth <= 0 || !Number.isFinite(svgHeight)) return;

    const updateScale = () => {
      if (canvas.clientWidth <= 0) return;
      const scale = Math.min(1.9, canvas.clientWidth / svgWidth);
      const height = svgHeight * scale;
      setPreviewGeometry((current) =>
        current.scale === scale && current.height === height
          ? current
          : { scale, height }
      );
    };

    const observer = new ResizeObserver(updateScale);
    observer.observe(canvas);
    updateScale();
    return () => observer.disconnect();
  }, [previewSvg]);

  const activeBackdropClass = backdrop ? BACKDROP_CLASSES[backdrop] : AUTO_BACKDROP_CLASS;
  const captionClass =
    backdrop === "dark"
      ? "text-zinc-400"
      : backdrop === "light" || backdrop === "checker"
        ? "text-neutral-600"
        : "text-neutral-600 dark:text-zinc-400";

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-[#3F3F46] bg-white/80 dark:bg-[#27272A] p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
          Live Preview
        </h2>
        <div className="flex rounded-md border border-neutral-300 dark:border-[#3F3F46] overflow-hidden text-xs">
          {BACKDROP_MODES.map((mode) => {
            const buttonClass =
              backdrop === null
                ? mode === "dark"
                  ? "hover:bg-neutral-100 dark:bg-sky-400 dark:text-[#18181B]"
                  : mode === "light"
                    ? "bg-sky-400 text-[#18181B] dark:bg-transparent dark:text-inherit dark:hover:bg-[#3F3F46]"
                    : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]"
                : backdrop === mode
                  ? "bg-sky-400 text-[#18181B]"
                  : "hover:bg-neutral-100 dark:hover:bg-[#3F3F46]";

            return (
              <button
                key={mode}
                type="button"
                onClick={() => onBackdropChange(backdrop === mode ? null : mode)}
                className={`px-2.5 py-1 capitalize transition cursor-pointer ${buttonClass}`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zoomed preview */}
      <div
        className={`rounded-lg border p-8 flex flex-col items-center justify-center gap-4 min-h-[140px] transition ${activeBackdropClass}`}
      >
        <div
          ref={previewCanvasRef}
          className="relative flex w-full items-center justify-center"
          style={{ height: `${previewGeometry.height}px` }}
        >
          <div
            className="flex-none"
            style={{
              transform: `scale(${previewGeometry.scale})`,
              transformOrigin: "center",
            }}
            dangerouslySetInnerHTML={{ __html: previewSvg }}
          />
        </div>
        <span className={`text-[11px] mt-2 ${captionClass}`}>
          Sample preview ({sampleValue.toLocaleString()})
        </span>
      </div>

      {/* Actual size */}
      <div className="flex flex-col gap-2 text-xs text-neutral-500 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span>
          {isCard
            ? `Actual card size (${compact ? (isSingleMetric ? "38px" : "42px") : isSingleMetric ? "48px" : "60px"} tall)`
            : `Actual badge size (${compact ? "18px" : "20px"} tall)`}
        </span>
        <div
          className="min-w-0 max-w-full overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: previewSvg }}
        />
      </div>

      {/* Real badge request */}
      <div className="pt-3 border-t border-neutral-200 dark:border-[#3F3F46] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-500">
            Real Badge (request)
          </span>
          <button
            type="button"
            onClick={onCheckLive}
            disabled={!canCheckLive || checkingLive}
            className="text-xs text-sky-500 dark:text-sky-400 hover:underline disabled:opacity-50 cursor-pointer"
          >
            {checkingLive ? "Loading..." : livePreviewStale ? "Refresh Live Badge" : "Check Live Badge"}
          </button>
        </div>
        {livePreviewStale && (
          <p role="status" className="text-[11px] text-amber-600 dark:text-amber-400">
            Settings changed since the last live badge request. Refresh to see the latest version.
          </p>
        )}
        <p className="text-[11px] text-neutral-500">
          Loading this badge records a request: Total and Today increment, Unique increments once per unique visitor all-time, and Live refreshes.
        </p>

        {livePreviewUrl && (
          <div
            className={`rounded-lg border p-3 flex items-center justify-center ${activeBackdropClass}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={livePreviewUrl}
              alt="Live badge preview"
              className={isCard ? "max-h-[60px] w-auto" : "h-5"}
            />
          </div>
        )}

        {statusMessage && (
          <p
            className={`text-xs rounded-md px-3 py-2 ${
              statusError
                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}
