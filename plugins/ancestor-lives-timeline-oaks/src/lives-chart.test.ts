import { describe, expect, it } from 'vitest';
import type { HubData } from '@oaksjs/plugin';
import { createPlugin } from '@oaksjs/plugin';
import { createMockPluginHost } from '@oaksjs/devtools';
import { hubToFtaTree } from 'family-tree-analysis-core';
import manifest from '../manifest.json' with { type: 'json' };
import { createAncestorLivesTimelineCallbacks } from './controller.js';
import { getStrings, normalizeLocale, STRINGS, SUPPORTED_LOCALES } from './i18n.js';
import {
  buildLives,
  getHistoricalMarkers,
  renderLivesSvg,
  type MarkerSetId,
} from './lives-chart.js';

const sampleHub: HubData = {
  people: [
    {
      id: 'I1',
      primaryName: { given: 'Ada', surname: 'Lovelace', full: 'Ada Lovelace' },
      sex: 'F',
      events: [
        {
          id: 'E1',
          type: 'BIRT',
          date: { year: 1815 },
          place: { id: 'P1', name: 'London, England' },
        },
        { id: 'E2', type: 'DEAT', date: { year: 1852 } },
      ],
      parentFamilyIds: ['F1'],
      spouseFamilyIds: [],
      mediaIds: [],
    },
    {
      id: 'I2',
      primaryName: { given: 'George', surname: 'Byron', full: 'George Byron' },
      sex: 'M',
      events: [
        { id: 'E3', type: 'BIRT', date: { year: 1788 } },
        { id: 'E4', type: 'DEAT', date: { year: 1824 } },
      ],
      parentFamilyIds: [],
      spouseFamilyIds: ['F1'],
      mediaIds: [],
    },
    {
      id: 'I3',
      primaryName: { given: 'Anne', surname: 'Milbanke', full: 'Anne Milbanke' },
      sex: 'F',
      events: [{ id: 'E5', type: 'BIRT', date: { year: 1792 } }],
      parentFamilyIds: [],
      spouseFamilyIds: ['F1'],
      mediaIds: [],
    },
  ],
  families: [{ id: 'F1', partner1Id: 'I2', partner2Id: 'I3', childIds: ['I1'], events: [] }],
};

describe('ancestor-lives-timeline-oaks', () => {
  it('builds lifespan bars with estimated end dates and renders SVG with markers', () => {
    const tree = hubToFtaTree(sampleHub, 'I1');
    const lives = buildLives(tree, 'I1', 4, 'generation');
    expect(lives).toHaveLength(3);
    expect(lives[0]!.id).toBe('I1');
    expect(lives[1]!.paternal).toBe(true);
    expect(lives[2]!.estimatedEnd).toBe(true);

    const { svg } = renderLivesSvg({
      lives,
      markerSet: 'uk',
      locale: 'en',
      theme: 'light',
    });
    expect(svg).toContain('Ada Lovelace');
    expect(svg).toContain('1841 census');
    expect(svg).toContain('lt-bar');
  });

  it('sorts chronologically by birth year when requested', () => {
    const tree = hubToFtaTree(sampleHub, 'I1');
    const lives = buildLives(tree, 'I1', 4, 'chronological');
    expect(lives.map((l) => l.id)).toEqual(['I2', 'I3', 'I1']);
  });

  it('renders high-contrast dark root bar text and standalone export headers', () => {
    const tree = hubToFtaTree(sampleHub, 'I1');
    const lives = buildLives(tree, 'I1', 4, 'generation');
    const { svg } = renderLivesSvg({
      lives,
      markerSet: 'poland',
      locale: 'pl',
      theme: 'dark',
      includeHeader: true,
      exportSubtitle: 'Ada Lovelace · 3 osób · do 4 pokoleń',
    });
    expect(svg).toContain('Oś czasu życia przodków');
    expect(svg).toContain('fill="#0f172a"');
    expect(getHistoricalMarkers('none', 'en')).toEqual([]);
  });

  it('completes OAKS protocol lifecycle, settings/theme/locale switches, and exports', async () => {
    const host = createMockPluginHost<'hub'>({
      dataFormat: 'hub',
      defaultData: sampleHub,
      allowedQueries: ['getAncestors', 'getPeople'],
    });

    const handle = createPlugin<'hub'>(createAncestorLivesTimelineCallbacks(), {
      port: host.port,
    });

    const ready = await host.init({
      rootPersonId: 'I1',
      selectedPersonId: 'I1',
      locale: 'en',
      theme: 'light',
    });

    expect(ready.supportedExports).toEqual(['svg', 'png', 'print-html']);
    expect(ready.settingsSchema.sections).toHaveLength(1);
    expect(host.queries.some((q) => q.method === 'getAncestors')).toBe(true);

    await host.setSettings({ generations: '7', markers: 'poland', sortMode: 'chronological' });
    await host.setTheme('dark');
    await host.setLocale('pl');
    expect(host.settingsSchemas.length).toBeGreaterThan(0);

    const svgExport = await host.exportChart('svg');
    expect(svgExport.mimeType).toBe('image/svg+xml');
    expect(String(svgExport.data)).toContain('Ada Lovelace');

    const printExport = await host.exportChart('print-html');
    expect(printExport.mimeType).toBe('text/html');
    expect(String(printExport.data)).toContain('<svg');

    await host.setRootPerson(null);
    expect(host.fatalErrors).toEqual([]);

    host.close();
    handle.destroy();
  });

  it('supports all 15 locales with exact key and interpolated value parity', () => {
    const expectedLocales = [
      'bg',
      'cs',
      'de',
      'en',
      'es',
      'fi',
      'fr',
      'hu',
      'it',
      'nl',
      'pl',
      'pt',
      'ru',
      'sv',
      'uk',
    ];
    expect([...SUPPORTED_LOCALES]).toEqual(expectedLocales);
    expect(Object.keys(STRINGS).sort()).toEqual(expectedLocales);

    const en = STRINGS.en;
    const enKeys = Object.keys(en).sort();
    const enMarkerKeys = Object.keys(en.markers).sort();
    const markerSets: MarkerSetId[] = ['world', 'uk', 'poland', 'us', 'none'];

    for (const loc of expectedLocales) {
      const s = getStrings(loc);
      expect(s).toBe(STRINGS[loc as keyof typeof STRINGS]);
      expect(getStrings(`${loc.toUpperCase()}-XX`)).toBe(s);
      expect(getStrings(`${loc}_XX.UTF-8`)).toBe(s);
      expect(Object.keys(s).sort()).toEqual(enKeys);
      expect(Object.keys(s.markers).sort()).toEqual(enMarkerKeys);

      for (const key of enKeys) {
        const val = s[key as keyof typeof s];
        const enVal = en[key as keyof typeof en];
        expect(typeof val).toBe(typeof enVal);
        if (typeof val === 'string') {
          expect(val.trim().length, `${loc}.${key}`).toBeGreaterThan(0);
        }
      }
      for (const key of enMarkerKeys) {
        const val = s.markers[key as keyof typeof s.markers];
        expect(val.trim().length, `${loc}.markers.${key}`).toBeGreaterThan(0);
      }

      for (const count of [0, 1, 2, 5, 21]) {
        const withRoot = s.summary('Ada', count, 6);
        const withoutRoot = s.summary('', count, 4);
        expect(withRoot, `${loc}.summary(${count})`).toContain('Ada');
        expect(withRoot, `${loc}.summary(${count})`).toContain(String(count));
        expect(withRoot, `${loc}.summary(${count})`).toContain('6');
        expect(withoutRoot, `${loc}.summary(${count})`).not.toContain('Ada');
        expect(withoutRoot, `${loc}.summary(${count})`).toContain(String(count));
        expect(withoutRoot, `${loc}.summary(${count})`).toContain('4');
      }
      expect(s.genLabel(0).trim().length).toBeGreaterThan(0);
      expect(s.genLabel(3)).toContain('3');

      for (const setId of markerSets) {
        const enMarkers = getHistoricalMarkers(setId, 'en');
        const locMarkers = getHistoricalMarkers(setId, loc);
        expect(locMarkers.map((m) => [m.year, m.kind])).toEqual(
          enMarkers.map((m) => [m.year, m.kind]),
        );
        for (const m of locMarkers) {
          expect(m.label.trim().length).toBeGreaterThan(0);
        }
      }
    }

    expect(normalizeLocale('xx-YY')).toBe('en');
    expect(getStrings('xx-YY')).toBe(en);
    expect(getStrings('')).toBe(en);
    expect(getStrings(undefined)).toBe(en);
  });

  it('provides localized manifest entries for all non-English locales within length limits', () => {
    expect(manifest.title.length).toBeLessThanOrEqual(120);
    expect(manifest.description.length).toBeLessThanOrEqual(500);

    const nonEn = SUPPORTED_LOCALES.filter((l) => l !== 'en');
    const locales = manifest.locales as Record<
      string,
      { title?: string; description?: string; readme?: string }
    >;
    expect(Object.keys(locales).sort()).toEqual([...nonEn]);

    for (const loc of nonEn) {
      const entry = locales[loc]!;
      expect(typeof entry.title).toBe('string');
      expect(typeof entry.description).toBe('string');
      expect(entry.title!.trim().length, `manifest.${loc}.title`).toBeGreaterThan(0);
      expect(entry.title!.length, `manifest.${loc}.title`).toBeLessThanOrEqual(120);
      expect(entry.description!.trim().length, `manifest.${loc}.description`).toBeGreaterThan(0);
      expect(entry.description!.length, `manifest.${loc}.description`).toBeLessThanOrEqual(500);
      expect(entry.readme, `manifest.${loc}.readme`).toBeUndefined();
    }
  });
});
