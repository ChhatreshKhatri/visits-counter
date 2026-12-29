export type BadgeStyle = "rounded" | "flat" | "pill";
export type BadgeFormat = "raw" | "comma" | "compact";
export type BadgeLayout = "card" | "segments";

export interface BadgeSegment {
  label: string;
  value: string | number;
  liveDot?: boolean;
  countBGColor?: string;
}

export interface SvgBadgeOptions {
  label: string;
  value: string | number;
  swap?: number;
  opacity?: number | string;
  shadowLabel?: string;
  shadowCount?: string;
  labelBGColor?: string;
  countBGColor?: string;
  labelTextColor?: string;
  countTextColor?: string;
  swapColors?: boolean;
  style?: BadgeStyle;
  format?: BadgeFormat;
  compact?: boolean;
  liveDot?: boolean;
  segments?: BadgeSegment[];
  layout?: BadgeLayout;
}

// Get an approximate width of the given string
const approxWidth = (str: string): number => {
  let size = 0;
  for (let i = 0; i < str.length; i++) {
    const s = str[i];
    if ("lij|' ".includes(s)) size += 37;
    else if ("![]fI.,:;/\\t".includes(s)) size += 50;
    else if ('`-(){}r"'.includes(s)) size += 60;
    else if ("*^zcsJkvxy".includes(s)) size += 85;
    else if ("aebdhnopqug#$L+<>=?_~FZT0123456789".includes(s)) size += 95;
    else if ("BSPEAKVXY&UwNRCHD".includes(s)) size += 112;
    else if ("QGOMm%W@".includes(s)) size += 135;
    else size += 65;
  }
  return (size * 6) / 1000.0;
};

// Escape XML special characters to prevent SVG injection
const escapeXml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Normalize hex color strings safely with a fallback
export const normalizeColor = (color: string | undefined, fallback: string): string => {
  if (!color || typeof color !== "string") return fallback;
  const cleaned = color.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return cleaned;
  }
  return fallback;
};

// Format numeric badge values
export const formatBadgeValue = (value: string | number, format: BadgeFormat = "raw"): string => {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || String(value).trim() === "") {
    return String(value);
  }
  if (format === "comma") {
    return Math.floor(num).toLocaleString("en-US");
  }
  if (format === "compact") {
    if (Math.abs(num) >= 1_000_000_000) {
      return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
    }
    if (Math.abs(num) >= 1_000_000) {
      return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (Math.abs(num) >= 1_000) {
      return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    }
    return String(Math.floor(num));
  }
  return String(value);
};

function renderLiveDot(cx: number, cy: number, r: number, active: boolean): string {
  const color = active ? "#10b981" : "#94a3b8";
  if (!active) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" />`;
  }
  return `<circle class="live-dot" cx="${cx}" cy="${cy}" r="${r}" fill="${color}" />`;
}

const LIVE_DOT_STYLE = `<style>.live-dot{animation:ck-pulse 2s ease-in-out infinite}@keyframes ck-pulse{0%,100%{opacity:1}50%{opacity:.35}}@media (prefers-reduced-motion:reduce){.live-dot{animation:none;opacity:1}}</style>`;
const FONT_FAMILY = "system-ui,-apple-system,Segoe UI,Roboto,sans-serif";

// Generate and return the SVG markup for single or multi-metric badges
export function SvgBadge(options: SvgBadgeOptions): string {
  const {
    label: rawLabel,
    value: rawValue,
    swap: rawSwap = 0,
    opacity: rawOpacity = 30,
    shadowLabel: rawShadowLabel = "000000",
    shadowCount: rawShadowCount = "000000",
    labelBGColor: rawLabelBG = "18181B",
    countBGColor: rawCountBG = "27272A",
    labelTextColor: rawLabelText = "E4E4E7",
    countTextColor: rawCountText = "38BDF8",
    swapColors = false,
    style = "rounded",
    format = "raw",
    compact = false,
    liveDot = false,
    segments,
    layout = "card",
  } = options;

  const labelBG = normalizeColor(rawLabelBG, "18181B");
  const countBG = normalizeColor(rawCountBG, "27272A");
  const labelText = normalizeColor(rawLabelText, "E4E4E7");
  const countText = normalizeColor(rawCountText, "38BDF8");

  const shadowLabel =
    rawShadowLabel === "1" ? "000000" : normalizeColor(rawShadowLabel, "000000");
  const shadowCount =
    rawShadowCount === "1" ? "000000" : normalizeColor(rawShadowCount, "000000");

  const parsedOpacity = typeof rawOpacity === "string" ? parseInt(rawOpacity, 10) : rawOpacity;
  const clampedOpacity = Number.isFinite(parsedOpacity)
    ? Math.max(0, Math.min(100, parsedOpacity))
    : 30;
  const fillOpacity = (clampedOpacity / 100).toFixed(2);
  const swap = Math.abs(Math.floor(Number(rawSwap) || 0)) % 2;

  // Multi-metric Mini Stats Card layout
  if (segments && segments.length > 0 && layout === "card") {
    const isSingleMetric = segments.length === 1;
    const cardHeight = compact ? (isSingleMetric ? 38 : 42) : isSingleMetric ? 48 : 60;
    const minColW = compact ? 0 : isSingleMetric ? 88 : 76;
    const cardRadius = style === "flat" ? 0 : style === "pill" ? cardHeight / 2 : compact ? 6 : 8;
    const cardBackground = swapColors ? countBG : labelBG;
    const cardBorder = swapColors ? labelBG : countBG;
    const labelFontSize = compact ? 9 : 9.5;
    const valueFontSize = compact ? 15 : 16;
    const colPadding = compact ? 14 : 28;
    const dividerInset = compact ? 7 : 14;
    const liveDotRadius = compact ? 2.2 : 2.8;
    const liveDotGap = compact ? 3 : 5;
    const liveDotTotalW = liveDotRadius * 2 + liveDotGap;

    const colWidths = segments.map((seg) => {
      const lbl = String(seg.label || "Total").toUpperCase();
      const val = formatBadgeValue(seg.value, format);
      const lblW =
        approxWidth(lbl) * labelFontSize +
        lbl.length * labelFontSize * 0.06 +
        (seg.liveDot ? liveDotTotalW : 0);
      const valW = approxWidth(val) * valueFontSize;
      return Math.max(minColW, Math.ceil(Math.max(lblW, valW) + colPadding));
    });

    const totalWidth = colWidths.reduce((sum, w) => sum + w, 0);
    const dividers: string[] = [];
    const items: string[] = [];
    const ariaParts: string[] = [];

    let cursorX = 0;
    segments.forEach((seg, idx) => {
      const colW = colWidths[idx];
      const centerX = cursorX + colW / 2;
      const lblRaw = String(seg.label || "Total").toUpperCase();
      const valRaw = formatBadgeValue(seg.value, format);
      const lblEsc = escapeXml(lblRaw);
      const valEsc = escapeXml(valRaw);

      if (idx > 0) {
        dividers.push(
          `<line x1="${cursorX}" y1="${dividerInset}" x2="${cursorX}" y2="${cardHeight - dividerInset}" stroke="#${labelText}" stroke-opacity="0.16" stroke-width="1" />`
        );
      }

      const numericVal = Number(seg.value);
      const dotActive = !Number.isFinite(numericVal) || numericVal > 0;
      const labelY = swap === 1 ? cardHeight * (compact ? 0.8 : 0.75) : cardHeight * (compact ? 0.37 : 11 / 30);
      const valueY = swap === 1 ? cardHeight * (compact ? 0.45 : 0.45) : cardHeight * (compact ? 0.78 : 22 / 30);
      const currentLabelText = labelText;
      const currentValueText = countText;
      const currentValueShadow = shadowCount;
      const labelWidth =
        approxWidth(lblRaw) * labelFontSize + lblRaw.length * labelFontSize * 0.06;
      const labelCenterX = seg.liveDot ? centerX + liveDotTotalW / 2 : centerX;

      if (seg.liveDot) {
        const dotX = labelCenterX - labelWidth / 2 - liveDotGap - liveDotRadius;
        items.push(renderLiveDot(dotX, labelY - (compact ? 3.2 : 3.4), liveDotRadius, dotActive));
      }

      items.push(
        `<text x="${labelCenterX.toFixed(1)}" y="${labelY}" text-anchor="middle" font-size="${labelFontSize}" font-weight="600" letter-spacing="0.06em" fill="#${currentLabelText}" fill-opacity="0.72">${lblEsc}</text>`
      );

      if (clampedOpacity > 0) {
        items.push(
          `<text x="${centerX.toFixed(1)}" y="${valueY + 0.8}" text-anchor="middle" font-size="${valueFontSize}" font-weight="700" fill="#${currentValueShadow}" fill-opacity="${fillOpacity}">${valEsc}</text>`
        );
      }

      items.push(
        `<text x="${centerX.toFixed(1)}" y="${valueY}" text-anchor="middle" font-size="${valueFontSize}" font-weight="700" fill="#${currentValueText}">${valEsc}</text>`
      );

      ariaParts.push(`${seg.label}: ${valRaw}`);
      cursorX += colW;
    });

    const aria = escapeXml(ariaParts.join(", "));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${cardHeight}" viewBox="0 0 ${totalWidth} ${cardHeight}" role="img" aria-label="${aria}">
  <title>${aria}</title>
  ${LIVE_DOT_STYLE}
  <rect x="0.5" y="0.5" width="${totalWidth - 1}" height="${cardHeight - 1}" rx="${cardRadius}" fill="#${cardBackground}" stroke="#${cardBorder}" stroke-opacity="0.55" stroke-width="1" />
  <g font-family="${FONT_FAMILY}">
    ${dividers.join("\n    ")}
    ${items.join("\n    ")}
  </g>
</svg>`;
  }

  const height = compact ? 18 : 20;
  const radius = style === "flat" ? 0 : style === "pill" ? (compact ? 9 : 10) : compact ? 3 : 4;
  const pillFontSize = compact ? 10 : 10.5;
  const pillTextY = compact ? 12.6 : 13.8;
  const pillShadowY = compact ? 13.3 : 14.5;
  const pillDotY = compact ? 9 : 10;
  const pillDotR = compact ? 2.2 : 2.8;
  const pillMinW = compact ? 0 : 24;
  const pillSegPad = compact ? 8 : 12;
  const pillSinglePad = compact ? 10 : 14;

  // Multi-metric segmented layout: [ Label | Val ][ Label | Val ]...
  if (segments && segments.length > 1) {
    let cursorX = 0;
    const rects: string[] = [];
    const texts: string[] = [];
    const ariaParts: string[] = [];

    segments.forEach((seg, idx) => {
      const segLabelRaw = String(seg.label || "Total");
      const segValueRaw = formatBadgeValue(seg.value, format);
      const segCountBG = normalizeColor(seg.countBGColor, countBG);
      const segLive = Boolean(seg.liveDot);

      const leftRaw = swap === 1 ? segValueRaw : segLabelRaw;
      const rightRaw = swap === 1 ? segLabelRaw : segValueRaw;
      const leftBG = swapColors ? segCountBG : labelBG;
      const rightBG = swapColors ? labelBG : segCountBG;
      const leftFG = swap === 1 ? countText : labelText;
      const rightFG = swap === 1 ? labelText : countText;
      const leftShw = swap === 1 ? shadowCount : shadowLabel;
      const rightShw = swap === 1 ? shadowLabel : shadowCount;
      const dotOnLeft = segLive && swap === 0;
      const dotOnRight = segLive && swap === 1;
      const dotPad = segLive ? (compact ? 7 : 9) : 0;

      const leftW = Math.max(pillMinW, Math.ceil(pillSegPad + approxWidth(leftRaw) * (compact ? 9 : 10) + (dotOnLeft ? dotPad : 0)));
      const rightW = Math.max(pillMinW, Math.ceil(pillSegPad + approxWidth(rightRaw) * (compact ? 9 : 10) + (dotOnRight ? dotPad : 0)));

      if (idx > 0) {
        rects.push(`<rect x="${cursorX}" width="1" height="${height}" fill="#000000" fill-opacity="0.18"/>`);
        cursorX += 1;
      }

      rects.push(`<rect x="${cursorX}" width="${leftW}" height="${height}" fill="#${leftBG}"/>`);
      rects.push(`<rect x="${cursorX + leftW}" width="${rightW}" height="${height}" fill="#${rightBG}"/>`);

      const leftEsc = escapeXml(leftRaw);
      const rightEsc = escapeXml(rightRaw);
      const leftTextX = cursorX + leftW / 2 + (dotOnLeft ? dotPad / 2 : 0);
      const rightTextX = cursorX + leftW + rightW / 2 + (dotOnRight ? dotPad / 2 : 0);

      if (segLive) {
        const numericVal = Number(seg.value);
        const dotActive = !Number.isFinite(numericVal) || numericVal > 0;
        const dotOffset = compact ? 6.5 : 8;
        const dotX = dotOnLeft ? cursorX + dotOffset : cursorX + leftW + dotOffset;
        texts.push(renderLiveDot(dotX, pillDotY, pillDotR, dotActive));
      }

      if (clampedOpacity > 0) {
        texts.push(
          `<text x="${leftTextX.toFixed(1)}" y="${pillShadowY}" text-anchor="middle" fill="#${leftShw}" fill-opacity="${fillOpacity}">${leftEsc}</text>`,
          `<text x="${rightTextX.toFixed(1)}" y="${pillShadowY}" text-anchor="middle" fill="#${rightShw}" fill-opacity="${fillOpacity}">${rightEsc}</text>`
        );
      }

      texts.push(
        `<text x="${leftTextX.toFixed(1)}" y="${pillTextY}" text-anchor="middle" fill="#${leftFG}">${leftEsc}</text>`,
        `<text x="${rightTextX.toFixed(1)}" y="${pillTextY}" text-anchor="middle" fill="#${rightFG}">${rightEsc}</text>`
      );

      ariaParts.push(`${segLabelRaw}: ${segValueRaw}`);
      cursorX += leftW + rightW;
    });

    const totalWidth = cursorX;
    const clipId = `badge-clip-seg-${style}-${totalWidth}`;
    const aria = escapeXml(ariaParts.join(", "));

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${height}" viewBox="0 0 ${totalWidth} ${height}" role="img" aria-label="${aria}">
  <title>${aria}</title>
  ${LIVE_DOT_STYLE}
  <clipPath id="${clipId}">
    <rect width="${totalWidth}" height="${height}" rx="${radius}" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#${clipId})">
    ${rects.join("\n    ")}
  </g>
  <g font-family="${FONT_FAMILY}" font-size="${pillFontSize}" font-weight="600">
    ${texts.join("\n    ")}
  </g>
</svg>`;
  }

  // Single-metric badge
  const effectiveLabel = String(rawLabel || "Total");
  const effectiveValue = formatBadgeValue(rawValue, format);
  const liveNumericVal = Number(rawValue);

  let leftTextRaw = effectiveLabel;
  let rightTextRaw = effectiveValue;
  const leftBG = swapColors ? countBG : labelBG;
  const rightBG = swapColors ? labelBG : countBG;
  const leftTextColor = swap === 1 ? countText : labelText;
  const rightTextColor = swap === 1 ? labelText : countText;
  const leftShadow = swap === 1 ? shadowCount : shadowLabel;
  const rightShadow = swap === 1 ? shadowLabel : shadowCount;
  let dotOnLeft = liveDot && swap === 0;

  if (swap === 1) {
    leftTextRaw = effectiveValue;
    rightTextRaw = effectiveLabel;
    dotOnLeft = false;
  }

  const leftText = escapeXml(leftTextRaw);
  const rightText = escapeXml(rightTextRaw);

  const dotPadding = liveDot ? (compact ? 8 : 10) : 0;
  const leftWidth = Math.max(pillMinW, Math.ceil(pillSinglePad + approxWidth(leftTextRaw) * (compact ? 9 : 10) + (dotOnLeft ? dotPadding : 0)));
  const rightWidth = Math.max(pillMinW, Math.ceil(pillSinglePad + approxWidth(rightTextRaw) * (compact ? 9 : 10) + (liveDot && !dotOnLeft ? dotPadding : 0)));
  const totalWidth = leftWidth + rightWidth;
  const clipId = `badge-clip-${style}-${totalWidth}`;

  const leftTextX = leftWidth / 2 + (dotOnLeft ? dotPadding / 2 : 0);
  const rightTextX = leftWidth + rightWidth / 2 + (liveDot && !dotOnLeft ? dotPadding / 2 : 0);

  const dotX = dotOnLeft ? (compact ? 7 : 9) : leftWidth + (compact ? 7 : 9);
  const dotActive = !Number.isFinite(liveNumericVal) || liveNumericVal > 0;
  const liveDotMarkup = liveDot ? `\n    ${renderLiveDot(dotX, pillDotY, pillDotR, dotActive)}` : "";

  const shadowMarkup =
    clampedOpacity > 0
      ? `
    <text x="${leftTextX.toFixed(1)}" y="${pillShadowY}" text-anchor="middle" fill="#${leftShadow}" fill-opacity="${fillOpacity}">${leftText}</text>
    <text x="${rightTextX.toFixed(1)}" y="${pillShadowY}" text-anchor="middle" fill="#${rightShadow}" fill-opacity="${fillOpacity}">${rightText}</text>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${height}" viewBox="0 0 ${totalWidth} ${height}" role="img" aria-label="${leftText}: ${rightText}">
  <title>${leftText}: ${rightText}</title>
  ${LIVE_DOT_STYLE}
  <clipPath id="${clipId}">
    <rect width="${totalWidth}" height="${height}" rx="${radius}" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#${clipId})">
    <rect width="${leftWidth}" height="${height}" fill="#${leftBG}"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="${height}" fill="#${rightBG}"/>
  </g>
  <g font-family="${FONT_FAMILY}" font-size="${pillFontSize}" font-weight="600">${liveDotMarkup}${shadowMarkup}
    <text x="${leftTextX.toFixed(1)}" y="${pillTextY}" text-anchor="middle" fill="#${leftTextColor}">${leftText}</text>
    <text x="${rightTextX.toFixed(1)}" y="${pillTextY}" text-anchor="middle" fill="#${rightTextColor}">${rightText}</text>
  </g>
</svg>`;
}
