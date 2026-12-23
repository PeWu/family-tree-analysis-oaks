import { describe, expect, it } from 'vitest';
import type { HubData } from '@oaksjs/plugin';
import { createPlugin } from '@oaksjs/plugin';
import { createMockPluginHost } from '@oaksjs/devtools';
import { hubToFtaTree } from 'family-tree-analysis-core';
import { createAncestorLivesTimelineCallbacks } from './controller.js';
import { buildLives, getHistoricalMarkers, renderLivesSvg } from './lives-chart.js';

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
});
