/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/ancestry.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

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

/** Readable path of sides from root to Ahnentafel number n. */
export function lineOf(n: number, locale = 'en'): string {
  const pl = locale.startsWith('pl');
  const bits = n.toString(2).slice(1);
  if (bits.length === 0) return pl ? 'osoba główna' : 'self';
  if (pl) {
    return [...bits].map((b) => (b === '0' ? 'ojciec' : 'matka')).join(' → ');
  }
  return [...bits].map((b) => (b === '0' ? 'father' : 'mother')).join("'s ");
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
