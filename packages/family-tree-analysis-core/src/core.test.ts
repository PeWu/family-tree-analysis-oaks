import { describe, expect, it } from 'vitest';
import type { HubData } from '@oaksjs/plugin';
import {
  ahnentafel,
  genOf,
  getGaps,
  hubToFtaTree,
  lineOf,
  paternal,
  recordCompletenessScore,
} from './index.js';

function sampleHub(): HubData {
  return {
    people: [
      {
        id: 'I1',
        primaryName: { given: 'Jan', surname: 'Kowalski', full: 'Jan Kowalski' },
        sex: 'M',
        events: [
          {
            id: 'E1',
            type: 'BIRT',
            date: { year: 1980 },
            place: { id: 'P1', name: 'Warsaw, Poland' },
          },
        ],
        parentFamilyIds: ['F1'],
        spouseFamilyIds: [],
        mediaIds: [],
        citations: [{ id: 'C1', sourceId: 'S1' }],
      },
      {
        id: 'I2',
        primaryName: { given: 'Piotr', surname: 'Kowalski', full: 'Piotr Kowalski' },
        sex: 'M',
        events: [
          {
            id: 'E2',
            type: 'BIRT',
            date: { year: 1950 },
            place: { id: 'P1', name: 'Warsaw, Poland' },
          },
          { id: 'E3', type: 'DEAT', date: { year: 1940 } },
        ],
        parentFamilyIds: [],
        spouseFamilyIds: ['F1'],
        mediaIds: [],
      },
      {
        id: 'I3',
        primaryName: { given: 'Anna', surname: 'Nowak', full: 'Anna Nowak' },
        sex: 'F',
        events: [{ id: 'E4', type: 'BIRT', date: { year: 1890 } }],
        parentFamilyIds: [],
        spouseFamilyIds: ['F1'],
        mediaIds: [],
      },
      {
        id: 'I4',
        primaryName: { given: 'Peter', surname: 'MacDonald', full: 'Peter MacDonald' },
        sex: 'M',
        events: [{ id: 'E5', type: 'BIRT', date: { year: 1840 } }],
        parentFamilyIds: [],
        spouseFamilyIds: [],
        mediaIds: [],
        citations: [{ id: 'C2', sourceId: 'S1' }],
      },
      {
        id: 'I5',
        primaryName: { given: 'Peter', surname: 'McDonald', full: 'Peter McDonald' },
        sex: 'M',
        events: [{ id: 'E6', type: 'BIRT', date: { year: 1841 } }],
        parentFamilyIds: [],
        spouseFamilyIds: [],
        mediaIds: [],
      },
      {
        id: 'I6',
        primaryName: { given: 'NoDates', surname: 'Person', full: 'NoDates Person' },
        sex: 'U',
        events: [],
        parentFamilyIds: [],
        spouseFamilyIds: [],
        mediaIds: [],
      },
    ],
    families: [
      {
        id: 'F1',
        partner1Id: 'I3',
        partner2Id: 'I2',
        childIds: ['I1'],
        events: [{ id: 'EF1', type: 'MARR', date: { year: 1978 } }],
      },
    ],
    sources: [{ id: 'S1', title: 'Civil Registry' }],
  };
}

describe('family-tree-analysis-core', () => {
  it('maps HubData into FtaTree with normalized husband/wife and Ahnentafel', () => {
    const tree = hubToFtaTree(sampleHub(), 'I1');
    const fam = tree.familyByKey.get('F1');
    expect(fam?.husband).toBe('I2');
    expect(fam?.wife).toBe('I3');

    const a = ahnentafel(tree, 'I1', 4);
    expect(a.get(1)?.id).toBe('I1');
    expect(a.get(2)?.id).toBe('I2');
    expect(a.get(3)?.id).toBe('I3');
    expect(paternal(2)).toBe(true);
    expect(paternal(3)).toBe(false);
    expect(genOf(2)).toBe(1);
    expect(lineOf(2, 'en')).toBe('father');
    expect(lineOf(3, 'pl')).toBe('matka');
  });

  it('detects all 6 research gap categories and ranks completeness', () => {
    const tree = hubToFtaTree(sampleHub(), 'I1');
    const gaps = getGaps(tree, 'en');
    const kinds = new Set(gaps.map((g) => g.kind));

    expect(kinds.has('inconsistent')).toBe(true);
    expect(kinds.has('line-stops')).toBe(true);
    expect(kinds.has('duplicate')).toBe(true);
    expect(kinds.has('no-birth')).toBe(true);
    expect(kinds.has('no-death')).toBe(true);
    expect(kinds.has('no-sources')).toBe(true);

    const dup = gaps.find((g) => g.kind === 'duplicate');
    expect(dup?.person.id).toBe('I4');
    expect(dup?.related?.id).toBe('I5');

    expect(recordCompletenessScore(tree, tree.byId.get('I4')!)).toBeGreaterThan(
      recordCompletenessScore(tree, tree.byId.get('I5')!),
    );
  });
});
