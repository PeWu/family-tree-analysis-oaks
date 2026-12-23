/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/gaps.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import { parentsOf, spouseFamilies } from './adapter.js';
import type { FtaPerson, FtaTree } from './types.js';

export type GapKind =
  'inconsistent' | 'line-stops' | 'duplicate' | 'no-birth' | 'no-death' | 'no-sources';

export interface Gap {
  kind: GapKind;
  person: FtaPerson;
  /** Direct ancestor generation, or null if not a direct ancestor. */
  gen: number | null;
  /** Family-link steps from the root person, or null if disconnected. */
  steps: number | null;
  /** Human-readable explanation of the finding. */
  detail: string;
  /** Second person involved (for duplicate pairs). */
  related?: FtaPerson;
  /** Lower number = higher priority. */
  rank: number;
}

const KIND_WEIGHT: Record<GapKind, number> = {
  inconsistent: 0,
  'line-stops': 1,
  duplicate: 2,
  'no-birth': 3,
  'no-death': 4,
  'no-sources': 5,
};

function priority(tree: FtaTree, p: FtaPerson, kind: GapKind): number {
  const g = tree.ancestorGen.get(p.id);
  const s = tree.steps.get(p.id);
  const closeness = g !== undefined ? g : s !== undefined ? 100 + s : 500;
  return closeness * 10 + KIND_WEIGHT[kind];
}

/** Collapse diacritics and common historical phonetic variants (Mc/Mac, ph/f, double letters). */
function normName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^m[ae]?c/, 'mc')
    .replace(/[^a-z ]/g, ' ')
    .replace(/ph/g, 'f')
    .replace(/(.)\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getGaps(tree: FtaTree, locale = 'en'): Gap[] {
  const pl = locale.startsWith('pl');
  const out: Gap[] = [];
  const thisYear = new Date().getFullYear();

  const add = (kind: GapKind, person: FtaPerson, detail: string, related?: FtaPerson) => {
    out.push({
      kind,
      person,
      gen: tree.ancestorGen.get(person.id) ?? null,
      steps: tree.steps.get(person.id) ?? null,
      detail,
      related,
      rank: priority(tree, person, kind),
    });
  };

  for (const p of tree.people) {
    const b = p.birth?.date?.year ?? null;
    const d = p.death?.date?.year ?? null;
    const isAncestor = tree.ancestorGen.has(p.id);
    const hasKnownParents = parentsOf(tree, p.id).length > 0;

    // 1. Date & chronological inconsistencies
    if (b && d && d < b) {
      add(
        'inconsistent',
        p,
        pl ? `Śmierć (${d}) przed urodzeniem (${b}).` : `Died (${d}) before born (${b}).`,
      );
    }
    if (b && d && d - b > 110) {
      add(
        'inconsistent',
        p,
        pl
          ? `Wiek ${d - b} lat (${b}–${d}) — sprawdź daty.`
          : `Age ${d - b} (${b} to ${d}) — check the dates.`,
      );
    }
    if (b) {
      for (const parent of parentsOf(tree, p.id)) {
        const pb = parent.birth?.date?.year ?? null;
        const pd = parent.death?.date?.year ?? null;
        const role = parent.sex === 'F' ? (pl ? 'matka' : 'mother') : pl ? 'ojciec' : 'father';
        if (pb && b - pb < 13) {
          add(
            'inconsistent',
            p,
            pl
              ? `${role} (${parent.name}) w wieku ${b - pb} lat przy narodzinach.`
              : `${role} (${parent.name}) was ${b - pb} when born.`,
          );
        }
        if (pb && ((parent.sex === 'F' && b - pb > 55) || (parent.sex !== 'F' && b - pb > 75))) {
          add(
            'inconsistent',
            p,
            pl
              ? `${role} (${parent.name}) w wieku ${b - pb} lat przy narodzinach.`
              : `${role} (${parent.name}) was ${b - pb} when born.`,
          );
        }
        if (pd && b > pd + 1) {
          add(
            'inconsistent',
            p,
            pl
              ? `Urodzenie (${b}) ponad rok po śmierci rodzica (${parent.name}, ${pd}).`
              : `Born (${b}) after ${role} (${parent.name}) died (${pd}).`,
          );
        }
      }
    }

    // 2. Lines that stop (brick-wall direct ancestors)
    if (isAncestor && !hasKnownParents) {
      const gen = tree.ancestorGen.get(p.id)!;
      add(
        'line-stops',
        p,
        pl
          ? `Brak zapisanych rodziców (pokolenie ${gen}).`
          : `No parents recorded (generation ${gen}).`,
      );
    }

    // 3. Missing birth year
    if (!b) {
      add(
        'no-birth',
        p,
        p.birth?.place
          ? pl
            ? `Brak roku urodzenia (miejsce: ${p.birth.place}).`
            : `No birth year (place given as ${p.birth.place}).`
          : pl
            ? 'Brak daty urodzenia.'
            : 'No birth date recorded.',
      );
    }

    // 4. Missing death year for people born > 100 years ago
    if (b && thisYear - b > 100 && !d) {
      add(
        'no-death',
        p,
        p.death
          ? pl
            ? `Urodz. ${b}; oznaczono jako zmarłą/ego, ale brak roku śmierci.`
            : `Born ${b}; marked deceased, no death year.`
          : pl
            ? `Urodz. ${b}; brak zapisanej daty śmierci lub pogrzebu.`
            : `Born ${b}; no death or burial recorded.`,
      );
    }

    // 5. No source citations
    if (p.citationCount === 0) {
      add(
        'no-sources',
        p,
        pl ? 'Brak przypisanych źródeł lub cytowań.' : 'No sources attached to this person.',
      );
    }
  }

  // 6. Possible duplicates: same phonetic name + birth year within 2 years (or same spouse)
  const buckets = new Map<string, FtaPerson[]>();
  for (const p of tree.people) {
    if (!p.given || !p.surname) continue;
    const key = `${normName(p.given.split(' ')[0]!)}|${normName(p.surname)}`;
    const list = buckets.get(key);
    if (list) list.push(p);
    else buckets.set(key, [p]);
  }
  const seenPairs = new Set<string>();
  for (const group of buckets.values()) {
    if (group.length < 2) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i]!;
        const b = group[j]!;
        const pairKey = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (seenPairs.has(pairKey)) continue;
        const ya = a.birth?.date?.year ?? null;
        const yb = b.birth?.date?.year ?? null;
        const sameYear = ya !== null && yb !== null && Math.abs(ya - yb) <= 2;
        const spousesA = new Set(
          spouseFamilies(tree, a)
            .map((m) => m.spouse?.id)
            .filter(Boolean),
        );
        const sharedSpouse = spouseFamilies(tree, b).some(
          (m) => m.spouse && spousesA.has(m.spouse.id),
        );
        if (!sameYear && !sharedSpouse) continue;
        seenPairs.add(pairKey);
        const detail = pl
          ? `Zapisany/a także jako ${b.name}${yb ? ` (ur. ${yb})` : ''}${sharedSpouse ? ' — wspólny małżonek' : ''}.`
          : `Also recorded as ${b.name}${yb ? ` (b. ${yb})` : ''}${sharedSpouse ? ' — shared spouse' : ''}.`;
        add('duplicate', a, detail, b);
      }
    }
  }

  return out.sort(
    (a, b) =>
      a.rank - b.rank ||
      (a.gen ?? 99) - (b.gen ?? 99) ||
      a.person.name.localeCompare(b.person.name),
  );
}

/** Completeness heuristic from upstream compare/page.tsx for suggesting which duplicate record to keep. */
export function recordCompletenessScore(tree: FtaTree, p: FtaPerson): number {
  const childCount = spouseFamilies(tree, p).reduce((sum, m) => sum + m.children.length, 0);
  return (
    p.citationCount * 2 + p.events.length + p.mediaCount + (p.famc.length > 0 ? 3 : 0) + childCount
  );
}

export function getGapTitles(locale = 'en'): Record<GapKind, { title: string; blurb: string }> {
  if (locale.startsWith('pl')) {
    return {
      inconsistent: {
        title: 'Daty niespójne',
        blurb:
          'Daty sprzeczne chronologicznie — najpewniej pomyłka przy wpisywaniu lub połączenie dwóch różnych osób.',
      },
      'line-stops': {
        title: 'Urwane linie (ślepe zaułki)',
        blurb: 'Bezpośredni przodkowie, dla których w drzewie nie zapisano jeszcze rodziców.',
      },
      duplicate: {
        title: 'Możliwe duplikaty',
        blurb:
          'Dwa rekordy o tym samym nazwisku fonetycznym i zbliżonym roku urodzenia lub wspólnym małżonku.',
      },
      'no-birth': {
        title: 'Brak daty urodzenia',
        blurb: 'Osoby bez zapisanego roku urodzenia — najpierw bezpośredni przodkowie.',
      },
      'no-death': {
        title: 'Brak daty śmierci',
        blurb: 'Osoby urodzone ponad 100 lat temu bez zapisanej daty śmierci lub pogrzebu.',
      },
      'no-sources': {
        title: 'Brak źródeł',
        blurb: 'Osoby w drzewie bez żadnego podpiętego cytowania lub dokumentu źródłowego.',
      },
    };
  }
  return {
    inconsistent: {
      title: 'Dates that do not fit',
      blurb:
        'Dates that contradict each other — usually a slip when entering or two people merged by mistake.',
    },
    'line-stops': {
      title: 'Lines that stop',
      blurb: 'Direct ancestors whose parents are not yet recorded in the tree.',
    },
    duplicate: {
      title: 'Possible duplicates',
      blurb:
        'Two records that look like the same person (matching phonetic name and birth year or shared spouse).',
    },
    'no-birth': {
      title: 'No birth date',
      blurb: 'People with no birth year recorded, direct ancestors first.',
    },
    'no-death': {
      title: 'No death date',
      blurb: 'People born more than a hundred years ago with no death or burial date.',
    },
    'no-sources': {
      title: 'No sources attached',
      blurb: 'People in the tree with zero citations attached to them or their events.',
    },
  };
}
