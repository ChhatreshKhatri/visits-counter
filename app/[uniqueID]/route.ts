import { NextResponse } from "next/server";
import { createVisitorHash, getBadgeMetric, type BadgeMetric } from "../lib/mongo";
import {
  SvgBadge,
  type BadgeFormat,
  type BadgeLayout,
  type BadgeStyle,
} from "../components/SvgBadge";

const IGNORED_PATH_PATTERNS = [
  /^robots\.txt$/i,
  /^sitemap\.xml$/i,
  /^favicon\.ico$/i,
  /^manifest\.json$/i,
  /^apple-touch-icon/i,
  /\.map$/i,
  /\.png$/i,
  /\.jpg$/i,
  /\.ico$/i,
  /\.css$/i,
  /\.js$/i,
];

const BOT_UA_PATTERN =
  /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebookexternalhit|twitterbot|linkedinbot|embedly|ahrefsbot|semrushbot|mj12bot|dotbot|uptime|headlesschrome|lighthouse/i;

const VALID_METRICS: readonly BadgeMetric[] = ["total", "unique", "today", "live"];
const VALID_STYLES: readonly BadgeStyle[] = ["rounded", "flat", "pill"];
const VALID_FORMATS: readonly BadgeFormat[] = ["raw", "comma", "compact"];
const VALID_LAYOUTS: readonly BadgeLayout[] = ["card", "segments"];

const DEFAULT_LABELS: Record<BadgeMetric, string> = {
  total: "Total",
  unique: "Unique",
  today: "Today",
  live: "Live",
};

const NO_CACHE_HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "X-Content-Type-Options": "nosniff",
};

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  return "0.0.0.0";
}

function parseMetrics(raw: string | null): BadgeMetric[] {
  if (!raw) return ["total"];
  const seen = new Set<BadgeMetric>();
  for (const part of raw.split(",")) {
    const key = part.trim().toLowerCase() as BadgeMetric;
    if (VALID_METRICS.includes(key)) {
      seen.add(key);
    }
  }
  return seen.size > 0 ? Array.from(seen) : ["total"];
}

const isTruthyParam = (value: string | null): boolean =>
  value === "1" || value?.toLowerCase() === "true";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawID = url.pathname.startsWith("/") ? url.pathname.slice(1) : url.pathname;
    const uniqueID = decodeURIComponent(rawID).trim();

    if (!uniqueID || IGNORED_PATH_PATTERNS.some((p) => p.test(uniqueID))) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(uniqueID) || uniqueID.length > 128) {
      return new NextResponse(
        "Bad Request: uniqueID may only contain letters, numbers, '.', '_', and '-' (max 128 chars)",
        { status: 400 }
      );
    }

    const metrics = parseMetrics(url.searchParams.get("metric") || url.searchParams.get("metrics") || url.searchParams.get("type"));
    const primaryMetric = metrics[0];

    const layoutParam = (url.searchParams.get("layout") || "card").toLowerCase();
    const layout: BadgeLayout = VALID_LAYOUTS.includes(layoutParam as BadgeLayout)
      ? (layoutParam as BadgeLayout)
      : "card";

    const styleParam = (url.searchParams.get("style") || "rounded").toLowerCase();
    const style: BadgeStyle = VALID_STYLES.includes(styleParam as BadgeStyle)
      ? (styleParam as BadgeStyle)
      : "rounded";

    const formatParam = (url.searchParams.get("format") || "raw").toLowerCase();
    const format: BadgeFormat = VALID_FORMATS.includes(formatParam as BadgeFormat)
      ? (formatParam as BadgeFormat)
      : "raw";

    const allowBots = isTruthyParam(url.searchParams.get("bots"));
    const heartbeat = isTruthyParam(url.searchParams.get("heartbeat"));
    const compact = isTruthyParam(
      url.searchParams.get("dense") ?? url.searchParams.get("compact")
    );

    const getParam = (primary: string, legacy: string): string | null =>
      url.searchParams.get(primary) ?? url.searchParams.get(legacy);

    const setIDCount = getParam("setCount", "SETC") || "0";
    const passKey = getParam("passKey", "PK") || uniqueID;
    const labelBGColor = getParam("labelBg", "LBGC") || "18181B";
    const countBGColor = getParam("countBg", "CBGC") || "27272A";
    const labelTextColor = getParam("labelColor", "LTC") || "E4E4E7";
    const countTextColor = getParam("countColor", "CTC") || "38BDF8";
    const shadowLabel = getParam("labelShadow", "LSHW") || "000000";
    const shadowCount = getParam("countShadow", "CSHW") || "000000";
    const shadowOpacity = getParam("shadowOpacity", "SHWO") || "30";
    const label =
      url.searchParams.get(`label_${primaryMetric}`)?.trim() ||
      url.searchParams.get("label")?.trim() ||
      DEFAULT_LABELS[primaryMetric];
    const swapParam = url.searchParams.get("swap");
    const swap = isTruthyParam(swapParam)
      ? 1
      : Math.abs(Math.floor(Number(swapParam))) % 2 || 0;
    const swapColors = isTruthyParam(url.searchParams.get("swapColors"));

    const userAgent = request.headers.get("user-agent") || "";
    const isBot = !allowBots && BOT_UA_PATTERN.test(userAgent);
    const ip = getClientIp(request);
    const visitorId = url.searchParams.get("vid");
    const visitorHash = createVisitorHash(ip, userAgent, uniqueID, visitorId);

    const result = await getBadgeMetric({
      uniqueID,
      passKey,
      setIDCount,
      metric: primaryMetric,
      visitorHash,
      isBot,
      heartbeat,
    });

    const segments =
      metrics.length > 1 || layout === "card"
        ? metrics.map((m) => ({
            label:
              metrics.length === 1
                ? label
                : url.searchParams.get(`label_${m}`)?.trim() || DEFAULT_LABELS[m],
            value: result.metrics[m],
            liveDot: m === "live",
          }))
        : undefined;

    const svgBadge = SvgBadge({
      label,
      value: result.value,
      swap,
      swapColors,
      opacity: shadowOpacity,
      shadowLabel,
      shadowCount,
      labelBGColor,
      countBGColor,
      labelTextColor,
      countTextColor,
      style,
      format,
      compact,
      liveDot: primaryMetric === "live",
      segments,
      layout,
    });

    return new NextResponse(svgBadge, {
      headers: NO_CACHE_HEADERS,
    });
  } catch (error) {
    console.error("Error generating badge:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
