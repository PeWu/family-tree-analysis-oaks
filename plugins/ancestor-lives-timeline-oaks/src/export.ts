/*!
 * Ancestor Lives Timeline — Export helpers (SVG, PNG, printable HTML)
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */

import type { ExportFormat, ExportOptions, ExportResult, ThemeMode } from '@oaksjs/plugin';
import { wrapSvgPrintHtml } from '@oaksjs/plugin/helpers';
import { getStrings } from './i18n.js';
import { renderLivesSvg, type LifeBar, type MarkerSetId } from './lives-chart.js';

export interface ExportTimelineParams {
  lives: LifeBar[];
  markerSet: MarkerSetId;
  locale: string;
  theme: ThemeMode;
  rootName: string;
  generations: number;
}

/** Rasterizes standalone SVG markup to a high-DPI PNG ArrayBuffer. */
async function svgMarkupToPng(
  svgMarkup: string,
  width: number,
  height: number,
  scale = 2,
): Promise<ArrayBuffer> {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to render SVG to image'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('Canvas 2D unavailable');
    ctx2d.scale(scale, scale);
    ctx2d.drawImage(img, 0, 0, width, height);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
    });
    return await pngBlob.arrayBuffer();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Produces an OAKS ExportResult in SVG, PNG, or printable HTML format. */
export async function exportTimeline(
  format: ExportFormat,
  options: ExportOptions | undefined,
  params: ExportTimelineParams,
): Promise<ExportResult> {
  const s = getStrings(params.locale);
  const subtitle = s.summary(params.rootName, params.lives.length, params.generations);
  const { svg, width, height } = renderLivesSvg({
    lives: params.lives,
    markerSet: params.markerSet,
    locale: params.locale,
    theme: format === 'print-html' ? 'light' : params.theme,
    selectedId: null,
    hoveredN: null,
    includeHeader: true,
    exportSubtitle: subtitle,
  });

  if (format === 'svg') {
    return {
      mimeType: 'image/svg+xml',
      data: svg,
      filename: 'ancestor-lives-timeline.svg',
    };
  }

  if (format === 'png') {
    const buf = await svgMarkupToPng(svg, width, height, options?.scale ?? 2);
    return {
      mimeType: 'image/png',
      data: buf,
      filename: 'ancestor-lives-timeline.png',
    };
  }

  if (format === 'print-html') {
    const html = wrapSvgPrintHtml(svg, {
      title: s.title,
      locale: params.locale,
      orientation: 'landscape',
    });
    return {
      mimeType: 'text/html',
      data: html,
      filename: 'ancestor-lives-timeline.html',
    };
  }

  throw new Error(`Unsupported export format: ${format}`);
}
