/*!
 * Adapted from hurricaneworks/family-tree-analysis
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import type {
  HubCitation,
  HubData,
  HubEvent,
  HubFamily,
  HubNote,
  HubPerson,
  HubPlace,
  HubSource,
  SimpleDate,
} from '@oaksjs/plugin';
import type {
  FtaCitation,
  FtaDate,
  FtaDateQualifier,
  FtaEvent,
  FtaFamily,
  FtaPerson,
  FtaSource,
  FtaTree,
} from './types.js';

function mapQualifier(q: SimpleDate['qualifier']): FtaDateQualifier {
  switch (q) {
    case 'about':
      return 'ABT';
    case 'before':
      return 'BEF';
    case 'after':
      return 'AFT';
    case 'between':
      return 'BET';
    case 'from_to':
      return 'RANGE';
    case 'calculated':
      return 'CAL';
    case 'estimated':
      return 'EST';
    default:
      return null;
  }
}

export function simpleDateToFta(d: SimpleDate | undefined): FtaDate | null {
  if (!d) return null;
  const year = typeof d.year === 'number' && Number.isFinite(d.year) ? d.year : null;
  const month = typeof d.month === 'number' && Number.isFinite(d.month) ? d.month : null;
  const day = typeof d.day === 'number' && Number.isFinite(d.day) ? d.day : null;
  const yearTo = typeof d.end?.year === 'number' && Number.isFinite(d.end.year) ? d.end.year : null;
  if (year === null && !d.raw) return null;
  const iso =
    year !== null && month !== null && day !== null
      ? `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      : null;
  return {
    raw: d.raw ?? (year !== null ? String(year) : ''),
    year,
    month,
    day,
    iso,
    qualifier: mapQualifier(d.qualifier),
    yearTo,
  };
}

function mapSex(sex: HubPerson['sex']): 'M' | 'F' | 'U' {
  if (sex === 'M' || sex === 'F') return sex;
  return 'U';
}

function splitNameFallback(full: string): { given: string | null; surname: string | null } {
  const cleaned = full.replace(/\//g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return { given: null, surname: null };
  const parts = cleaned.split(' ');
  if (parts.length === 1) return { given: parts[0]!, surname: null };
  return {
    given: parts.slice(0, -1).join(' '),
    surname: parts[parts.length - 1]!,
  };
}

/** Merge multiple HubData payloads (e.g. ancestors + descendants fallback on lazy sources). */
export function mergeHubData(...datasets: HubData[]): HubData {
  const people = new Map<string, HubPerson>();
  const families = new Map<string, HubFamily>();
  const events = new Map<string, HubEvent>();
  const places = new Map<string, HubPlace>();
  const sources = new Map<string, HubSource>();
  const citations = new Map<string, HubCitation>();
  const notes = new Map<string, HubNote>();

  for (const ds of datasets) {
    for (const p of ds.people ?? []) people.set(p.id, p);
    for (const f of ds.families ?? []) families.set(f.id, f);
    for (const e of ds.events ?? []) events.set(e.id, e);
    for (const pl of ds.places ?? []) places.set(pl.id, pl);
    for (const s of ds.sources ?? []) sources.set(s.id, s);
    for (const c of ds.citations ?? []) citations.set(c.id, c);
    for (const n of ds.notes ?? []) notes.set(n.id, n);
  }

  return {
    people: [...people.values()],
    families: [...families.values()],
    events: [...events.values()],
    places: [...places.values()],
    sources: [...sources.values()],
    citations: [...citations.values()],
    notes: [...notes.values()],
  };
}

export function hubToFtaTree(data: HubData, rootPersonId?: string | null): FtaTree {
  const eventsById = new Map<string, HubEvent>((data.events ?? []).map((e) => [e.id, e]));
  const placesById = new Map<string, HubPlace>((data.places ?? []).map((p) => [p.id, p]));
  const notesById = new Map<string, HubNote>((data.notes ?? []).map((n) => [n.id, n]));
  const sourcesById = new Map<string, HubSource>((data.sources ?? []).map((s) => [s.id, s]));
  const citationsById = new Map<string, HubCitation>((data.citations ?? []).map((c) => [c.id, c]));
  const rawPeopleById = new Map<string, HubPerson>(data.people.map((p) => [p.id, p]));

  const resolveEvent = (ref: string | HubEvent): HubEvent | undefined =>
    typeof ref === 'string' ? eventsById.get(ref) : ref;
  const resolvePlace = (ev: HubEvent): string | null => {
    const pl = ev.place ?? (ev.placeId ? placesById.get(ev.placeId) : undefined);
    return pl?.name?.trim() || pl?.title?.trim() || null;
  };
  const resolveNote = (ref: string | HubNote): string | null => {
    const n = typeof ref === 'string' ? notesById.get(ref) : ref;
    return n?.text?.trim() || null;
  };
  const resolveCitation = (ref: string | HubCitation): FtaCitation | null => {
    const c = typeof ref === 'string' ? citationsById.get(ref) : ref;
    if (!c) return null;
    const src = c.source ?? (c.sourceId ? sourcesById.get(c.sourceId) : undefined);
    return {
      id: c.id,
      sourceId: c.sourceId ?? src?.id ?? null,
      sourceTitle: src?.title ?? null,
      page: c.page ?? null,
      text: c.text ?? null,
    };
  };

  const mapEvents = (refs: (string | HubEvent)[] | undefined): FtaEvent[] => {
    const out: FtaEvent[] = [];
    for (const ref of refs ?? []) {
      const ev = resolveEvent(ref);
      if (!ev) continue;
      const evNotes = (ev.notes ?? []).map(resolveNote).filter((x): x is string => Boolean(x));
      const evCits = (ev.citations ?? [])
        .map(resolveCitation)
        .filter((x): x is FtaCitation => Boolean(x));
      out.push({
        type: ev.type,
        label: ev.label ?? null,
        date: simpleDateToFta(ev.date),
        place: resolvePlace(ev),
        value: ev.description?.trim() || null,
        note: evNotes.length ? evNotes.join('\n') : null,
        citations: evCits,
      });
    }
    return out;
  };

  const sources = new Map<string, FtaSource>();
  for (const s of data.sources ?? []) {
    sources.set(s.id, {
      id: s.id,
      title: s.title || null,
      author: s.author ?? null,
      publication: s.publication ?? null,
    });
  }

  const thisYear = new Date().getFullYear();

  const people: FtaPerson[] = [];
  const byId = new Map<string, FtaPerson>();

  for (const hp of data.people) {
    const events = mapEvents(hp.events);
    // Include attributes like OCCU/EDUC/TITL as events if not already present
    for (const attr of hp.attributes ?? []) {
      const baseType = attr.type.split(':')[0]!;
      if (baseType === 'OCCU' && attr.value) {
        const already = events.some((e) => e.type === 'OCCU' && e.value === attr.value);
        if (!already) {
          events.push({
            type: 'OCCU',
            label: null,
            date: null,
            place: null,
            value: attr.value,
            note: null,
            citations: [],
          });
        }
      }
    }

    const birthEv =
      events.find((e) => e.type === 'BIRT') ??
      events.find((e) => e.type === 'CHR' || e.type === 'BAPM') ??
      null;
    const deathEv =
      events.find((e) => e.type === 'DEAT') ??
      events.find((e) => e.type === 'BURI' || e.type === 'CREM') ??
      null;

    const birth = birthEv ? { date: birthEv.date, place: birthEv.place } : null;
    const death = deathEv ? { date: deathEv.date, place: deathEv.place } : null;

    const birthYear = birth?.date?.year ?? null;
    const hasDeathMarker = Boolean(deathEv);
    const living = !hasDeathMarker && (birthYear === null || thisYear - birthYear <= 100);

    // Deduplicate citation count across person + events
    const seenCits = new Set<string>();
    for (const ref of hp.citations ?? []) {
      const c = resolveCitation(ref);
      if (c) seenCits.add(c.id);
    }
    for (const ev of events) {
      for (const c of ev.citations) seenCits.add(c.id);
    }

    const fullName =
      hp.primaryName.full?.trim() ||
      [hp.primaryName.given, hp.primaryName.surname].filter(Boolean).join(' ').trim() ||
      'Unknown';
    const fallback = splitNameFallback(fullName);
    const given = hp.primaryName.given?.trim() || fallback.given;
    const surname = hp.primaryName.surname?.trim() || fallback.surname;

    const altNames = (hp.alternateNames ?? [])
      .map((a) => a.full?.trim())
      .filter((x): x is string => Boolean(x && x !== fullName));

    const notes = (hp.notes ?? []).map(resolveNote).filter((x): x is string => Boolean(x));

    const mediaIds = Array.from(
      new Set([hp.primaryMediaId, ...(hp.mediaIds ?? [])].filter((m): m is string => Boolean(m))),
    );

    const fp: FtaPerson = {
      id: hp.id,
      name: fullName,
      given,
      surname,
      suffix: hp.primaryName.suffix ?? null,
      altNames,
      sex: mapSex(hp.sex),
      birth,
      death,
      living,
      famc: [...(hp.parentFamilyIds ?? [])],
      fams: [...(hp.spouseFamilyIds ?? [])],
      events,
      notes,
      citationCount: seenCits.size,
      mediaIds,
      primaryMediaId: hp.primaryMediaId ?? mediaIds[0] ?? null,
      mediaCount: mediaIds.length,
    };

    people.push(fp);
    byId.set(fp.id, fp);
  }

  const families: FtaFamily[] = [];
  const familyByKey = new Map<string, FtaFamily>();

  for (const hf of data.families) {
    const p1 = hf.partner1Id ? rawPeopleById.get(hf.partner1Id) : undefined;
    const p2 = hf.partner2Id ? rawPeopleById.get(hf.partner2Id) : undefined;

    let husband: string | null = null;
    let wife: string | null = null;

    if (p1 && p2) {
      if (p1.sex === 'M' && p2.sex !== 'M') {
        husband = p1.id;
        wife = p2.id;
      } else if (p1.sex === 'F' && p2.sex !== 'F') {
        husband = p2.id;
        wife = p1.id;
      } else if (p2.sex === 'M' && p1.sex !== 'M') {
        husband = p2.id;
        wife = p1.id;
      } else {
        husband = p1.id;
        wife = p2.id;
      }
    } else if (p1) {
      if (p1.sex === 'F') wife = p1.id;
      else husband = p1.id;
    } else if (p2) {
      if (p2.sex === 'M') husband = p2.id;
      else wife = p2.id;
    }

    const ff: FtaFamily = {
      key: hf.id,
      husband,
      wife,
      children: [...(hf.childIds ?? [])],
      events: mapEvents(hf.events),
    };
    families.push(ff);
    familyByKey.set(ff.key, ff);

    // Count family event citations toward partners as well
    for (const ev of ff.events) {
      if (ev.citations.length > 0) {
        if (husband && byId.has(husband)) byId.get(husband)!.citationCount += ev.citations.length;
        if (wife && byId.has(wife)) byId.get(wife)!.citationCount += ev.citations.length;
      }
    }
  }

  const resolvedRoot =
    (rootPersonId && byId.has(rootPersonId) ? rootPersonId : people[0]?.id) ?? '';

  // Compute direct ancestor generations (BFS upward from resolvedRoot)
  const ancestorGen = new Map<string, number>();
  if (resolvedRoot && byId.has(resolvedRoot)) {
    ancestorGen.set(resolvedRoot, 0);
    const q: string[] = [resolvedRoot];
    while (q.length > 0) {
      const id = q.shift()!;
      const gen = ancestorGen.get(id)!;
      const p = byId.get(id);
      if (!p) continue;
      for (const fk of p.famc) {
        const f = familyByKey.get(fk);
        if (!f) continue;
        for (const pid of [f.husband, f.wife]) {
          if (pid && byId.has(pid) && !ancestorGen.has(pid)) {
            ancestorGen.set(pid, gen + 1);
            q.push(pid);
          }
        }
      }
    }
  }

  // Compute undirected family-link distance (steps) from resolvedRoot
  const steps = new Map<string, number>();
  if (resolvedRoot && byId.has(resolvedRoot)) {
    steps.set(resolvedRoot, 0);
    const q: string[] = [resolvedRoot];
    while (q.length > 0) {
      const id = q.shift()!;
      const d = steps.get(id)!;
      const p = byId.get(id);
      if (!p) continue;
      const neighbors = new Set<string>();
      for (const fk of [...p.famc, ...p.fams]) {
        const f = familyByKey.get(fk);
        if (!f) continue;
        if (f.husband) neighbors.add(f.husband);
        if (f.wife) neighbors.add(f.wife);
        for (const cid of f.children) neighbors.add(cid);
      }
      for (const nid of neighbors) {
        if (byId.has(nid) && !steps.has(nid)) {
          steps.set(nid, d + 1);
          q.push(nid);
        }
      }
    }
  }

  return {
    rootId: resolvedRoot,
    people,
    families,
    byId,
    familyByKey,
    sources,
    ancestorGen,
    steps,
  };
}

export function parentsOf(tree: FtaTree, personId: string): FtaPerson[] {
  const p = tree.byId.get(personId);
  if (!p) return [];
  const out: FtaPerson[] = [];
  const seen = new Set<string>();
  for (const fk of p.famc) {
    const f = tree.familyByKey.get(fk);
    if (!f) continue;
    for (const pid of [f.husband, f.wife]) {
      if (pid && !seen.has(pid)) {
        const parent = tree.byId.get(pid);
        if (parent) {
          seen.add(pid);
          out.push(parent);
        }
      }
    }
  }
  return out;
}

export function spouseFamilies(
  tree: FtaTree,
  person: FtaPerson,
): Array<{ family: FtaFamily; spouse: FtaPerson | null; children: FtaPerson[] }> {
  const out: Array<{ family: FtaFamily; spouse: FtaPerson | null; children: FtaPerson[] }> = [];
  for (const fk of person.fams) {
    const fam = tree.familyByKey.get(fk);
    if (!fam) continue;
    const spouseId = fam.husband === person.id ? fam.wife : fam.husband;
    const spouse = spouseId ? (tree.byId.get(spouseId) ?? null) : null;
    const children = fam.children
      .map((cid) => tree.byId.get(cid))
      .filter((c): c is FtaPerson => Boolean(c));
    out.push({ family: fam, spouse, children });
  }
  return out;
}
