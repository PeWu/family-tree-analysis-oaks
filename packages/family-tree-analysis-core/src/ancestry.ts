/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/ancestry.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import { normalizeLocale, type SupportedLocale } from './locale.js';
import type { FtaPerson, FtaTree } from './types.js';

export type Ahnen = Map<number, FtaPerson>;

/**
 * Ahnentafel numbering from a root person: root is 1, father is 2n, mother is 2n+1.
 * Generation g (root = 0) holds numbers 2^g .. 2^(g+1)-1. Missing numbers are lines that stop.
 */
export function ahnentafel(tree: FtaTree, rootId: string, maxGen: number): Ahnen {
  const out: Ahnen = new Map();
  const root = tree.byId.get(rootId);
  if (!root) return out;
  const queue: [number, FtaPerson][] = [[1, root]];
  while (queue.length > 0) {
    const [n, p] = queue.shift()!;
    out.set(n, p);
    const gen = Math.floor(Math.log2(n));
    if (gen >= maxGen) continue;
    const fam = tree.familyByKey.get(p.famc[0] ?? '');
    const father = fam?.husband ? tree.byId.get(fam.husband) : undefined;
    const mother = fam?.wife ? tree.byId.get(fam.wife) : undefined;
    if (father && !out.has(2 * n)) queue.push([2 * n, father]);
    if (mother && !out.has(2 * n + 1)) queue.push([2 * n + 1, mother]);
  }
  return out;
}

export const genOf = (n: number): number => Math.floor(Math.log2(n));

/** True when n descends from the root's father (even side of the first split). */
export const paternal = (n: number): boolean => n >= 2 && n.toString(2)[1] === '0';

const LINE_TERMS: Record<SupportedLocale, { self: string; father: string; mother: string }> = {
  bg: { self: 'основно лице', father: 'баща', mother: 'майка' },
  cs: { self: 'výchozí osoba', father: 'otec', mother: 'matka' },
  de: { self: 'Ausgangsperson', father: 'Vater', mother: 'Mutter' },
  en: { self: 'self', father: 'father', mother: 'mother' },
  es: { self: 'persona principal', father: 'padre', mother: 'madre' },
  fi: { self: 'päähenkilö', father: 'isä', mother: 'äiti' },
  fr: { self: 'personne principale', father: 'père', mother: 'mère' },
  hu: { self: 'kiinduló személy', father: 'apa', mother: 'anya' },
  it: { self: 'persona principale', father: 'padre', mother: 'madre' },
  nl: { self: 'hoofdpersoon', father: 'vader', mother: 'moeder' },
  pl: { self: 'osoba główna', father: 'ojciec', mother: 'matka' },
  pt: { self: 'pessoa principal', father: 'pai', mother: 'mãe' },
  ru: { self: 'основная персона', father: 'отец', mother: 'мать' },
  sv: { self: 'huvudperson', father: 'far', mother: 'mor' },
  uk: { self: 'головна особа', father: 'батько', mother: 'мати' },
};

/** Readable path of sides from root to Ahnentafel number n. */
export function lineOf(n: number, locale = 'en'): string {
  const lang = normalizeLocale(locale);
  const terms = LINE_TERMS[lang];
  const bits = n.toString(2).slice(1);
  if (bits.length === 0) return terms.self;
  const parts = [...bits].map((b) => (b === '0' ? terms.father : terms.mother));
  return lang === 'en' ? parts.join("'s ") : parts.join(' → ');
}

export function ancestorsInGen(
  a: Ahnen,
  gen: number,
): Array<{ n: number; person: FtaPerson | undefined }> {
  const from = 2 ** gen;
  const to = 2 ** (gen + 1);
  const rows: Array<{ n: number; person: FtaPerson | undefined }> = [];
  for (let n = from; n < to; n++) {
    rows.push({ n, person: a.get(n) });
  }
  return rows;
}
