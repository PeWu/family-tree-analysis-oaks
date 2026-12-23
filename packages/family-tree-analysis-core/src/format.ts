/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/format.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import type { FtaDate, FtaPerson } from './types.js';

const MONTHS_EN = [
  '',
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTHS_PL = [
  '',
  'sty',
  'lut',
  'mar',
  'kwi',
  'maj',
  'cze',
  'lip',
  'sie',
  'wrz',
  'paź',
  'lis',
  'gru',
];

export function fmtDate(d: FtaDate | null | undefined, locale = 'en'): string {
  if (!d) return '';
  if (d.year === null) return d.raw;
  const pl = locale.startsWith('pl');
  const months = pl ? MONTHS_PL : MONTHS_EN;
  const core =
    d.day && d.month
      ? `${d.day} ${months[d.month] ?? ''} ${d.year}`
      : d.month
        ? `${months[d.month] ?? ''} ${d.year}`
        : String(d.year);

  switch (d.qualifier) {
    case 'ABT':
      return pl ? `ok. ${core}` : `about ${core}`;
    case 'BEF':
      return pl ? `przed ${core}` : `before ${core}`;
    case 'AFT':
      return pl ? `po ${core}` : `after ${core}`;
    case 'CAL':
      return pl ? `obl. ${core}` : `calculated ${core}`;
    case 'EST':
      return pl ? `szac. ${core}` : `estimated ${core}`;
    case 'BET':
      return d.yearTo
        ? pl
          ? `między ${d.year} a ${d.yearTo}`
          : `between ${d.year} and ${d.yearTo}`
        : pl
          ? `ok. ${d.year}`
          : `about ${d.year}`;
    case 'RANGE':
      return d.yearTo ? `${d.year}–${d.yearTo}` : String(d.year);
    default:
      return core;
  }
}

export function lifespan(p: FtaPerson, locale = 'en'): string {
  const pl = locale.startsWith('pl');
  const b = p.birth?.date?.year;
  const d = p.death?.date?.year;
  if (b && d) return `${b}–${d}`;
  if (b)
    return p.living
      ? pl
        ? `ur. ${b}`
        : `born ${b}`
      : pl
        ? `ur. ${b}, brak daty śmierci`
        : `born ${b}, death unrecorded`;
  if (d) return pl ? `zm. ${d}` : `died ${d}`;
  return pl ? 'brak dat' : 'no dates recorded';
}

const EVENT_LABELS_EN: Record<string, string> = {
  BIRT: 'Born',
  DEAT: 'Died',
  BURI: 'Buried',
  CREM: 'Cremated',
  BAPM: 'Baptised',
  CHR: 'Christened',
  CENS: 'Census',
  RESI: 'Residence',
  PROB: 'Probate',
  WILL: 'Will',
  OCCU: 'Occupation',
  EMIG: 'Emigrated',
  IMMI: 'Immigrated',
  NATU: 'Naturalised',
  MARR: 'Married',
  DIV: 'Divorced',
  ENGA: 'Engaged',
  EDUC: 'Education',
  RETI: 'Retired',
  GRAD: 'Graduated',
  ADOP: 'Adopted',
  _MILT: 'Military',
  _EMPLOY: 'Employment',
};

const EVENT_LABELS_PL: Record<string, string> = {
  BIRT: 'Urodzenie',
  DEAT: 'Śmierć',
  BURI: 'Pogrzeb',
  CREM: 'Kremacja',
  BAPM: 'Chrzest',
  CHR: 'Chrzest',
  CENS: 'Spis ludności',
  RESI: 'Zamieszkanie',
  PROB: 'Spadek',
  WILL: 'Testament',
  OCCU: 'Zawód',
  EMIG: 'Emigracja',
  IMMI: 'Imigracja',
  NATU: 'Naturalizacja',
  MARR: 'Ślub',
  DIV: 'Rozwód',
  ENGA: 'Zaręczyny',
  EDUC: 'Wykształcenie',
  RETI: 'Emerytura',
  GRAD: 'Ukończenie nauki',
  ADOP: 'Adopcja',
  _MILT: 'Służba wojskowa',
  _EMPLOY: 'Zatrudnienie',
};

export function eventLabel(type: string, locale = 'en'): string {
  const map = locale.startsWith('pl') ? EVENT_LABELS_PL : EVENT_LABELS_EN;
  return map[type] ?? type;
}

export function ancestorLabel(gen: number, sex: FtaPerson['sex'], locale = 'en'): string {
  if (locale.startsWith('pl')) {
    if (gen === 0) return 'osoba główna';
    if (gen === 1) return sex === 'F' ? 'matka' : sex === 'M' ? 'ojciec' : 'rodzic';
    if (gen === 2) return sex === 'F' ? 'babcia' : sex === 'M' ? 'dziadek' : 'dziadek/babcia';
    if (gen === 3)
      return sex === 'F' ? 'prababcia' : sex === 'M' ? 'pradziadek' : 'pradziadek/prababcia';
    const base = sex === 'F' ? 'prababcia' : sex === 'M' ? 'pradziadek' : 'przodek';
    return `${gen - 2}× ${base}`;
  }
  if (gen === 0) return 'root person';
  const base = sex === 'F' ? 'mother' : sex === 'M' ? 'father' : 'parent';
  if (gen === 1) return base;
  if (gen === 2) return `grand${base}`;
  if (gen === 3) return `great-grand${base}`;
  return `${gen - 2}× great-grand${base}`;
}

const ENT: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function cleanPlace(s: string | null | undefined): string {
  return (s ?? '')
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e: string) => ENT[e] ?? _)
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCharCode(Number(d)))
    .trim();
}

export function shortPlace(s: string | null | undefined): string {
  const cleaned = cleanPlace(s);
  if (!cleaned) return '';
  const parts = cleaned
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  return parts.slice(0, 2).join(', ');
}

export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w));
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0]!}${words[words.length - 1]![0]!}`.toUpperCase();
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
