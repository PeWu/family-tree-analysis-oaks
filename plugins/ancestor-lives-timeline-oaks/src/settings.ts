/*!
 * Ancestor Lives Timeline — Host settings schema and value parsers
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { getStrings } from './i18n.js';
import type { MarkerSetId, SortMode } from './lives-chart.js';

export interface TimelineSettings extends SettingsValues {
  generations: string;
  markers: MarkerSetId;
  sortMode: SortMode;
}

export const DEFAULT_SETTINGS: TimelineSettings = {
  generations: '6',
  markers: 'world',
  sortMode: 'generation',
};

/** Builds the localized OAKS settings schema exposed to the host UI. */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const s = getStrings(locale);
  return {
    sections: [
      {
        id: 'timeline',
        title: s.secDisplay,
        fields: [
          {
            key: 'generations',
            type: 'select',
            label: s.fGens,
            options: [
              { value: '4', label: '4' },
              { value: '5', label: '5' },
              { value: '6', label: '6' },
              { value: '7', label: '7' },
              { value: '8', label: '8' },
            ],
            default: DEFAULT_SETTINGS.generations,
          },
          {
            key: 'markers',
            type: 'select',
            label: s.fMarkers,
            options: [
              { value: 'world', label: s.optWorld },
              { value: 'uk', label: s.optUk },
              { value: 'poland', label: s.optPoland },
              { value: 'us', label: s.optUs },
              { value: 'none', label: s.optNone },
            ],
            default: DEFAULT_SETTINGS.markers,
          },
          {
            key: 'sortMode',
            type: 'select',
            label: s.fSort,
            options: [
              { value: 'generation', label: s.sortGen },
              { value: 'chronological', label: s.sortChrono },
            ],
            default: DEFAULT_SETTINGS.sortMode,
          },
        ],
      },
    ],
  };
}

/** Clamps the configured generation depth to the supported 3..8 range. */
export function parseGenerations(settings: SettingsValues): number {
  const n = Number(settings.generations ?? DEFAULT_SETTINGS.generations);
  return Number.isFinite(n) ? Math.min(8, Math.max(3, Math.round(n))) : 6;
}

/** Normalizes the selected historical marker preset ID. */
export function parseMarkerSet(settings: SettingsValues): MarkerSetId {
  const m = String(settings.markers ?? DEFAULT_SETTINGS.markers);
  if (m === 'uk' || m === 'poland' || m === 'us' || m === 'none') return m;
  return 'world';
}

/** Normalizes the selected row sort order. */
export function parseSortMode(settings: SettingsValues): SortMode {
  return settings.sortMode === 'chronological' ? 'chronological' : 'generation';
}
