"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SvgBadge, type BadgeFormat, type BadgeLayout, type BadgeStyle } from "./SvgBadge";
import { IdentitySection } from "./IdentitySection";
import { AppearanceSection } from "./AppearanceSection";
import { AdvancedSection } from "./AdvancedSection";
import { BadgePreviewCard } from "./BadgePreviewCard";
import { EmbedCodeCard } from "./EmbedCodeCard";
import { BADGE_DEFAULTS, METRIC_META } from "../lib/badgeConfig";
import {
  buildBadgeUrl,
  buildSeparateSnippets,
  buildSnippets,
  isDefaultUniqueId,
  isValidUniqueId,
} from "../lib/badgeUrl";
import type { BackdropMode, BadgeColors, MetricType, SnippetTab } from "../types/badge";

const emptySubscribe = () => () => {};
const getClientOrigin = () => window.location.origin;
const getServerOrigin = () => "https://visits.chhatreshkhatri.com";

export function BadgeGenerator() {
  const origin = useSyncExternalStore(emptySubscribe, getClientOrigin, getServerOrigin);
  const [uniqueID, setUniqueID] = useState("my-project");
  const [metrics, setMetrics] = useState<MetricType[]>(BADGE_DEFAULTS.metrics);
  const [layout, setLayout] = useState<BadgeLayout>(BADGE_DEFAULTS.layout);
  const [separateMode, setSeparateMode] = useState(false);
  const [labels, setLabels] = useState<Record<MetricType, string>>({
    total: METRIC_META.total.defaultLabel,
    unique: METRIC_META.unique.defaultLabel,
    today: METRIC_META.today.defaultLabel,
    live: METRIC_META.live.defaultLabel,
  });
  const [format, setFormat] = useState<BadgeFormat>(BADGE_DEFAULTS.format);
  const [compact, setCompact] = useState(BADGE_DEFAULTS.compact);
  const [style, setStyle] = useState<BadgeStyle>(BADGE_DEFAULTS.style);
  const [opacity, setOpacity] = useState(BADGE_DEFAULTS.opacity);
  const [swap, setSwap] = useState(BADGE_DEFAULTS.swap);
  const [swapColors, setSwapColors] = useState(BADGE_DEFAULTS.swapColors);
  const [colors, setColors] = useState<BadgeColors>({
    labelBGColor: BADGE_DEFAULTS.labelBGColor,
    countBGColor: BADGE_DEFAULTS.countBGColor,
    labelTextColor: BADGE_DEFAULTS.labelTextColor,
    countTextColor: BADGE_DEFAULTS.countTextColor,
    shadowLabelColor: BADGE_DEFAULTS.shadowLabelColor,
    shadowCountColor: BADGE_DEFAULTS.shadowCountColor,
  });

  const [backdrop, setBackdrop] = useState<BackdropMode | null>(null);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>("markdown");
  const [copied, setCopied] = useState(false);

  const [passKey, setPassKey] = useState("");
  const [setCountValue, setSetCountValue] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);

  const [livePreviewUrl, setLivePreviewUrl] = useState<string | null>(null);
  const [lastCheckedBadgeUrl, setLastCheckedBadgeUrl] = useState<string | null>(null);
  const [checkingLive, setCheckingLive] = useState(false);

  useEffect(() => {
    if (!livePreviewUrl?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(livePreviewUrl);
  }, [livePreviewUrl]);

  const idValid = isValidUniqueId(uniqueID);
  const idDefault = isDefaultUniqueId(uniqueID);
  const primaryMetric = metrics[0] ?? "total";
  const effectiveLabel =
    labels[primaryMetric].trim() || METRIC_META[primaryMetric].defaultLabel;
  const effectiveAlt = metrics
    .map((metric) => labels[metric].trim() || METRIC_META[metric].defaultLabel)
    .join(", ");

  const previewSvg = useMemo(
    () =>
      SvgBadge({
        label: effectiveLabel,
        value: METRIC_META[primaryMetric].sampleValue,
        swap,
        swapColors,
        opacity,
        shadowLabel: colors.shadowLabelColor,
        shadowCount: colors.shadowCountColor,
        labelBGColor: colors.labelBGColor,
        countBGColor: colors.countBGColor,
        labelTextColor: colors.labelTextColor,
        countTextColor: colors.countTextColor,
        style,
        format,
        compact,
        liveDot: primaryMetric === "live",
        segments: metrics.map((m) => ({
          label: labels[m].trim() || METRIC_META[m].defaultLabel,
          value: METRIC_META[m].sampleValue,
          liveDot: m === "live",
        })),
        layout,
      }),
    [effectiveLabel, labels, metrics, primaryMetric, layout, swap, swapColors, opacity, colors, style, format, compact]
  );

  const badgeUrl = useMemo(
    () =>
      buildBadgeUrl({
        origin,
        uniqueID,
        metrics,
        layout,
        labels,
        format,
        compact,
        style,
        swap,
        swapColors,
        opacity,
        colors,
      }),
    [origin, uniqueID, metrics, layout, labels, format, compact, style, swap, swapColors, opacity, colors]
  );

  const livePreviewStale =
    lastCheckedBadgeUrl !== null &&
    (lastCheckedBadgeUrl !== badgeUrl || livePreviewUrl === null);

  const isMulti = metrics.length > 1;
  const snippets = useMemo(
    () =>
      isMulti && separateMode
        ? buildSeparateSnippets({
            origin,
            uniqueID,
            metrics,
            labels,
            format,
            compact,
            style,
            swap,
            swapColors,
            opacity,
            colors,
          })
        : buildSnippets(badgeUrl, effectiveAlt),
    [isMulti, separateMode, origin, uniqueID, metrics, labels, format, compact, style, swap, swapColors, opacity, colors, badgeUrl, effectiveAlt]
  );

  const handleUniqueIDChange = (value: string) => {
    setUniqueID(value);
    setLivePreviewUrl(null);
  };

  const handleLabelChange = (metric: MetricType, value: string) => {
    setLabels((prev) => ({ ...prev, [metric]: value }));
  };

  const handleToggleMetric = (target: MetricType) => {
    setMetrics((prev) => {
      let next: MetricType[];
      if (prev.includes(target)) {
        if (prev.length === 1) return prev; // Keep at least 1 metric active
        next = prev.filter((m) => m !== target);
      } else {
        next = [...prev, target];
      }
      return next;
    });
    setLivePreviewUrl(null);
  };

  const handleColorChange = (key: keyof BadgeColors, value: string) => {
    setColors((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippets[snippetTab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusError(true);
      setStatusMessage("Could not copy automatically. Select the snippet below.");
    }
  };

  const handleCheckLive = () => {
    if (!idValid) return;
    setCheckingLive(true);
    setStatusMessage(null);
    setStatusError(false);
    setLastCheckedBadgeUrl(badgeUrl);
    const sep = badgeUrl.includes("?") ? "&" : "?";
    setLivePreviewUrl(`${badgeUrl}${sep}heartbeat=1&_=${Date.now()}`);
    setTimeout(() => setCheckingLive(false), 400);
  };

  const handleUpdateCount = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setStatusError(false);

    if (!idValid) {
      setStatusError(true);
      setStatusMessage("Enter a valid Unique ID first.");
      return;
    }
    if (!passKey.trim() || !setCountValue.trim()) {
      setStatusError(true);
      setStatusMessage("Both Pass Key and Count are required to set a count.");
      return;
    }

    try {
      const params = new URLSearchParams({
        passKey: passKey.trim(),
        setCount: setCountValue.trim(),
      });
      const res = await fetch(
        `${origin}/${encodeURIComponent(uniqueID.trim())}?${params.toString()}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setStatusError(true);
        setStatusMessage("Failed to update count. Check your Unique ID and Pass Key.");
        return;
      }
      const badgeSvg = await res.blob();
      setLivePreviewUrl(URL.createObjectURL(badgeSvg));
      setLastCheckedBadgeUrl(badgeUrl);
      setStatusError(false);
      setStatusMessage(
        "Count updated. The badge below shows the response; the Pass Key is never added to your embed URL."
      );
    } catch {
      setStatusError(true);
      setStatusMessage("Network error while updating count.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-6">
        <IdentitySection
          uniqueID={uniqueID}
          onUniqueIDChange={handleUniqueIDChange}
          isIdValid={idValid}
          isDefaultId={idDefault}
          labels={labels}
          onLabelChange={handleLabelChange}
          metrics={metrics}
          onToggleMetric={handleToggleMetric}
          onReorderMetrics={(nextOrder) => {
            setMetrics(nextOrder);
            setLivePreviewUrl(null);
          }}
          layout={layout}
          onLayoutChange={setLayout}
          format={format}
          onFormatChange={setFormat}
          compact={compact}
          onCompactChange={setCompact}
          style={style}
          onStyleChange={setStyle}
        />

        <AppearanceSection
          colors={colors}
          onColorChange={handleColorChange}
          onApplyPreset={setColors}
          swap={swap}
          onSwapChange={setSwap}
          swapColors={swapColors}
          onSwapColorsChange={setSwapColors}
          opacity={opacity}
          onOpacityChange={setOpacity}
        />

        <AdvancedSection
          passKey={passKey}
          onPassKeyChange={setPassKey}
          setCountValue={setCountValue}
          onSetCountValueChange={setSetCountValue}
          onSubmit={handleUpdateCount}
        />
      </div>

      <aside className="lg:col-span-5 lg:sticky lg:top-8 space-y-5">
        <BadgePreviewCard
          previewSvg={previewSvg}
          sampleValue={METRIC_META[primaryMetric].sampleValue}
          backdrop={backdrop}
          onBackdropChange={setBackdrop}
          livePreviewUrl={livePreviewUrl}
          livePreviewStale={livePreviewStale}
          checkingLive={checkingLive}
          canCheckLive={idValid}
          onCheckLive={handleCheckLive}
          statusMessage={statusMessage}
          statusError={statusError}
          isCard={layout === "card"}
          compact={compact}
          isSingleMetric={!isMulti}
        />

        <EmbedCodeCard
          snippetTab={snippetTab}
          onTabChange={(tab) => {
            setSnippetTab(tab);
            setCopied(false);
          }}
          snippets={snippets}
          copied={copied}
          onCopy={handleCopy}
          isMulti={isMulti}
          separateMode={separateMode}
          onSeparateModeChange={(sep) => {
            setSeparateMode(sep);
            setCopied(false);
          }}
        />
      </aside>
    </div>
  );
}
