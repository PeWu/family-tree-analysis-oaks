/*!
 * Ancestor Lives Timeline — SVG Gantt chart builder
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import type { ThemeMode } from '@oaksjs/plugin';
import {
  ahnentafel,
  cleanPlace,
  escapeHtml,
  genOf,
  paternal,
  type FtaTree,
} from 'family-tree-analysis-core';
import { getStrings } from './i18n.js';

export interface LifeBar {
  id: string;
  n: number;
  gen: number;
  paternal: boolean;
  name: string;
  start: number;
  end: number;
  estimatedStart: boolean;
  estimatedEnd: boolean;
  living: boolean;
  place: string | null;
}

export type MarkerSetId = 'world' | 'uk' | 'poland' | 'us' | 'none';
export type SortMode = 'generation' | 'chronological';

export interface HistoricalMarker {
  year: number;
  label: string;
  kind: 'war' | 'census' | 'event';
}

export interface TimelinePalette {
  bg: string;
  ink: string;
  inkSoft: string;
  rootFill: string;
  rootText: string;
  rule: string;
  grid: string;
  sea: string;
  heather: string;
  war: string;
  event: string;
  census: string;
  highlight: string;
}

/** Returns light or dark editorial SVG colors with high text contrast. */
export function getTimelinePalette(theme: ThemeMode): TimelinePalette {
  const dark = theme === 'dark';
  return {
    bg: dark ? '#0f172a' : '#ffffff',
    ink: dark ? '#f1f5f9' : '#0f172a',
    inkSoft: dark ? '#94a3b8' : '#475569',
    rootFill: dark ? '#e2e8f0' : '#1e293b',
    rootText: dark ? '#0f172a' : '#ffffff',
    rule: dark ? '#334155' : '#cbd5e1',
    grid: dark ? '#1e293b' : '#e2e8f0',
    sea: dark ? '#5aa3c7' : '#2f6a86',
    heather: dark ? '#a48cc9' : '#6b5a86',
    war: dark ? '#f87171' : '#b91c1c',
    event: dark ? '#fbbf24' : '#92400e',
    census: dark ? '#94a3b8' : '#64748b',
    highlight: dark ? '#f8fafc' : '#0f172a',
  };
}

/** Returns historical era markers for the selected preset and locale. */
export function getHistoricalMarkers(setId: MarkerSetId, locale = 'en'): HistoricalMarker[] {
  const pl = locale.startsWith('pl');
  switch (setId) {
    case 'none':
      return [];
    case 'uk':
      return [
        { year: 1841, label: pl ? 'Spis 1841' : '1841 census', kind: 'census' },
        { year: 1847, label: pl ? 'Głód w Irlandii' : 'Irish Famine', kind: 'event' },
        { year: 1861, label: '1861', kind: 'census' },
        { year: 1881, label: '1881', kind: 'census' },
        { year: 1901, label: '1901', kind: 'census' },
        { year: 1914, label: pl ? 'I wojna św.' : 'WWI', kind: 'war' },
        { year: 1921, label: '1921', kind: 'census' },
        { year: 1939, label: pl ? 'II wojna św.' : 'WWII', kind: 'war' },
      ];
    case 'poland':
      return [
        { year: 1795, label: pl ? 'III rozbiór' : '3rd Partition', kind: 'event' },
        { year: 1830, label: pl ? 'Powst. listop.' : 'Nov. Uprising', kind: 'war' },
        { year: 1863, label: pl ? 'Powst. styczn.' : 'Jan. Uprising', kind: 'war' },
        { year: 1914, label: pl ? 'I wojna św.' : 'WWI', kind: 'war' },
        { year: 1918, label: pl ? 'Niepodległość' : 'Independence', kind: 'event' },
        { year: 1939, label: pl ? 'II wojna św.' : 'WWII', kind: 'war' },
        { year: 1945, label: '1945', kind: 'event' },
        { year: 1989, label: '1989', kind: 'event' },
      ];
    case 'us':
      return [
        { year: 1776, label: pl ? 'Niepodległość USA' : '1776', kind: 'event' },
        { year: 1850, label: pl ? 'Spis 1850' : '1850 census', kind: 'census' },
        { year: 1861, label: pl ? 'Wojna secesyjna' : 'Civil War', kind: 'war' },
        { year: 1880, label: '1880', kind: 'census' },
        { year: 1900, label: '1900', kind: 'census' },
        { year: 1917, label: pl ? 'I wojna św.' : 'WWI', kind: 'war' },
        { year: 1929, label: pl ? 'Wielki kryzys' : 'Depression', kind: 'event' },
        { year: 1941, label: pl ? 'II wojna św.' : 'WWII', kind: 'war' },
      ];
    case 'world':
    default:
      return [
        { year: 1789, label: pl ? 'Rew. francuska' : 'French Rev.', kind: 'event' },
        { year: 1848, label: pl ? 'Wiosna Ludów' : '1848', kind: 'event' },
        { year: 1914, label: pl ? 'I wojna św.' : 'WWI', kind: 'war' },
        { year: 1918, label: '1918', kind: 'event' },
        { year: 1939, label: pl ? 'II wojna św.' : 'WWII', kind: 'war' },
        { year: 1945, label: '1945', kind: 'event' },
        { year: 1969, label: pl ? 'Księżyc' : 'Apollo 11', kind: 'event' },
        { year: 1989, label: '1989', kind: 'event' },
      ];
  }
}

/** Extracts and sorts direct ancestor lifespan bars from the root person upward. */
export function buildLives(
  tree: FtaTree,
  rootId: string,
  maxGen: number,
  sortMode: SortMode = 'generation',
): LifeBar[] {
  const a = ahnentafel(tree, rootId, maxGen);
  const thisYear = new Date().getFullYear();
  const lives: LifeBar[] = [];

  for (const [n, p] of a) {
    const b = p.birth?.date?.year ?? null;
    const d = p.death?.date?.year ?? null;
    if (b === null && d === null) continue;
    const start = b ?? (d !== null ? d - 70 : null);
    const end = d ?? (p.living ? thisYear : b !== null ? Math.min(b + 75, thisYear) : null);
    if (start === null || end === null) continue;
    const clampedEnd = Math.max(end, start + 1);
    lives.push({
      id: p.id,
      n,
      gen: genOf(n),
      paternal: paternal(n),
      name: p.name,
      start,
      end: clampedEnd,
      estimatedStart: b === null,
      estimatedEnd: d === null && !p.living,
      living: p.living && d === null,
      place: cleanPlace(p.birth?.place) || null,
    });
  }

  if (sortMode === 'chronological') {
    lives.sort((x, y) => x.start - y.start || x.gen - y.gen || x.n - y.n);
  } else {
    lives.sort((x, y) => x.gen - y.gen || x.n - y.n);
  }
  return lives;
}

export interface RenderLivesOptions {
  lives: LifeBar[];
  markerSet: MarkerSetId;
  locale: string;
  theme: ThemeMode;
  selectedId?: string | null;
  hoveredN?: number | null;
  /** When true, embeds a standalone title & legend header inside the SVG (for file exports). */
  includeHeader?: boolean;
  /** Optional subtitle shown inside the standalone export header. */
  exportSubtitle?: string;
}

/** Renders the ancestor lifespan timeline as crisp standalone SVG markup. */
export function renderLivesSvg(opts: RenderLivesOptions): {
  svg: string;
  width: number;
  height: number;
} {
  const { lives, markerSet, locale, theme, selectedId, hoveredN, includeHeader, exportSubtitle } =
    opts;
  const colors = getTimelinePalette(theme);
  const s = getStrings(locale);

  if (lives.length === 0) {
    return {
      width: 960,
      height: 160,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 160" width="960" height="160" role="img" aria-label="${escapeHtml(s.chartAriaLabel)}"><rect x="0" y="0" width="960" height="160" fill="${colors.bg}" /><text x="480" y="84" font-size="14" fill="${colors.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${escapeHtml(s.empty)}</text></svg>`,
    };
  }

  const rawMin = Math.min(...lives.map((l) => l.start));
  const rawMax = Math.max(...lives.map((l) => l.end));
  const minY = Math.floor(rawMin / 10) * 10;
  const maxY = Math.ceil((rawMax + 2) / 10) * 10;
  const span = Math.max(20, maxY - minY);

  const W = 980;
  const PAD_L = 24;
  const PAD_R = 24;
  const ROW = lives.length > 48 ? 16 : lives.length > 26 ? 20 : 24;
  const BAR_H = Math.max(10, ROW - 6);
  const HEADER_H = includeHeader ? 56 : 0;
  const TOP = HEADER_H + 46;
  const BOTTOM = 32;
  const H = TOP + lives.length * ROW + BOTTOM;
  const plotW = W - PAD_L - PAD_R;

  const xOf = (y: number) => PAD_L + ((y - minY) / span) * plotW;
  const tickStep = span > 260 ? 50 : span > 140 ? 20 : 10;

  const parts: string[] = [];
  parts.push(
    `<svg class="lt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeHtml(s.chartAriaLabel)}">`,
  );
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${colors.bg}" />`);

  if (includeHeader) {
    parts.push(
      `<text x="${PAD_L}" y="26" font-size="18" font-weight="600" fill="${colors.ink}" font-family="Georgia, 'Times New Roman', serif">${escapeHtml(s.title)}</text>`,
    );
    if (exportSubtitle) {
      parts.push(
        `<text x="${PAD_L}" y="44" font-size="11.5" fill="${colors.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${escapeHtml(exportSubtitle)}</text>`,
      );
    }
    const legendItems = [
      { label: s.paternal, fill: colors.sea, opacity: 1 },
      { label: s.maternal, fill: colors.heather, opacity: 1 },
      { label: s.estimated, fill: colors.sea, opacity: 0.45 },
    ];
    let lx = W - PAD_R;
    for (let i = legendItems.length - 1; i >= 0; i--) {
      const item = legendItems[i]!;
      const labelW = item.label.length * 6.5;
      lx -= labelW;
      parts.push(
        `<text x="${lx.toFixed(1)}" y="27" font-size="11" fill="${colors.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${escapeHtml(item.label)}</text>`,
      );
      lx -= 18;
      parts.push(
        `<rect x="${lx.toFixed(1)}" y="18.5" width="12" height="9" rx="2" fill="${item.fill}" opacity="${item.opacity}" />`,
      );
      lx -= 14;
    }
  }

  // Grid ticks
  for (let y = Math.ceil(minY / tickStep) * tickStep; y <= maxY; y += tickStep) {
    const x = xOf(y);
    parts.push(
      `<line x1="${x.toFixed(1)}" y1="${TOP - 6}" x2="${x.toFixed(1)}" y2="${H - BOTTOM + 4}" stroke="${colors.grid}" stroke-width="1" />`,
    );
    parts.push(
      `<text x="${x.toFixed(1)}" y="${H - 10}" font-size="11" fill="${colors.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${y}</text>`,
    );
  }

  // Historical markers
  const markers = getHistoricalMarkers(markerSet, locale).filter(
    (m) => m.year >= minY && m.year <= maxY,
  );
  let lastLabelX = -999;
  let stagger = false;
  for (const m of markers) {
    const x = xOf(m.year);
    const stroke =
      m.kind === 'war' ? colors.war : m.kind === 'event' ? colors.event : colors.census;
    const dash = m.kind === 'census' ? '2 3' : '4 3';
    if (x - lastLabelX < 58) stagger = !stagger;
    else stagger = false;
    lastLabelX = x;
    const labelY = HEADER_H + (stagger ? 29 : 14);
    const halfEst = Math.max(20, m.label.length * 3.2);
    const clampedLabelX = Math.min(W - PAD_R - halfEst, Math.max(PAD_L + halfEst, x));

    parts.push(
      `<line x1="${x.toFixed(1)}" y1="${TOP - 10}" x2="${x.toFixed(1)}" y2="${H - BOTTOM + 2}" stroke="${stroke}" stroke-width="${m.kind === 'war' ? 1.25 : 1}" stroke-dasharray="${dash}" opacity="0.72" />`,
    );
    parts.push(
      `<text x="${clampedLabelX.toFixed(1)}" y="${labelY}" font-size="10.5" fill="${stroke}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="${m.kind === 'war' ? '600' : '400'}">${escapeHtml(m.label)}</text>`,
    );
  }

  // Horizontal axis line
  parts.push(
    `<line x1="${PAD_L}" y1="${TOP - 6}" x2="${W - PAD_R}" y2="${TOP - 6}" stroke="${colors.rule}" stroke-width="1" />`,
  );

  // Lifespan bars
  for (let i = 0; i < lives.length; i++) {
    const l = lives[i]!;
    const y = TOP + i * ROW;
    const x1 = xOf(l.start);
    const x2 = xOf(l.end);
    const bw = Math.max(6, x2 - x1);
    const isRoot = l.n === 1;
    const fill = isRoot ? colors.rootFill : l.paternal ? colors.sea : colors.heather;
    const insideTextFill = isRoot ? colors.rootText : '#ffffff';
    const estimated = l.estimatedStart || l.estimatedEnd;
    const isActive = hoveredN === l.n || (selectedId !== null && selectedId === l.id);
    const baseOpacity = estimated ? 0.52 : 0.88;
    const opacity = isActive ? 1 : baseOpacity;

    // Subtle generation divider line when generation changes
    if (i > 0 && lives[i - 1]!.gen !== l.gen) {
      parts.push(
        `<line x1="${PAD_L}" y1="${(y - 2).toFixed(1)}" x2="${W - PAD_R}" y2="${(y - 2).toFixed(1)}" stroke="${colors.rule}" stroke-width="0.6" opacity="0.45" />`,
      );
    }

    const showInlineLabel = bw >= 72 || l.gen <= 2 || isActive;
    const labelFitsInside = bw >= Math.min(l.name.length * 6.4 + 14, 150);
    const shortName = l.name.length > 26 ? `${l.name.slice(0, 24)}…` : l.name;
    const endText = l.living ? s.present : `${l.estimatedEnd ? '~' : ''}${l.end}`;
    const ariaLabel = `${l.name} (${l.estimatedStart ? '~' : ''}${l.start}–${endText})`;

    parts.push(
      `<g class="lt-bar${isActive ? ' is-active' : ''}" data-person-id="${escapeHtml(l.id)}" data-n="${l.n}" data-base-opacity="${baseOpacity}" tabindex="0" role="button" aria-label="${escapeHtml(ariaLabel)}">`,
    );
    parts.push(
      `<rect class="lt-bar-rect" x="${x1.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${BAR_H}" rx="3" fill="${fill}" opacity="${opacity}"${isActive ? ` stroke="${colors.highlight}" stroke-width="1.8"` : ''} />`,
    );
    if (showInlineLabel) {
      if (labelFitsInside && !estimated) {
        parts.push(
          `<text x="${(x1 + 6).toFixed(1)}" y="${(y + BAR_H - 3.5).toFixed(1)}" font-size="${ROW >= 20 ? 11 : 10}" fill="${insideTextFill}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${escapeHtml(shortName)}</text>`,
        );
      } else {
        const placeLeft = x2 + 120 > W - PAD_R && x1 > PAD_L + 130;
        const tx = placeLeft ? x1 - 6 : x2 + 6;
        const anchor = placeLeft ? 'end' : 'start';
        parts.push(
          `<text x="${tx.toFixed(1)}" y="${(y + BAR_H - 3).toFixed(1)}" font-size="${ROW >= 20 ? 11 : 10}" fill="${colors.ink}" text-anchor="${anchor}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${escapeHtml(shortName)}</text>`,
        );
      }
    }
    parts.push(`</g>`);
  }

  parts.push(`</svg>`);
  return { svg: parts.join(''), width: W, height: H };
}
