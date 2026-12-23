/*!
 * Adapted from hurricaneworks/family-tree-analysis
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

export type FtaDateQualifier = 'ABT' | 'BEF' | 'AFT' | 'BET' | 'CAL' | 'EST' | 'RANGE' | null;

export interface FtaDate {
  raw: string;
  year: number | null;
  month: number | null;
  day: number | null;
  iso: string | null;
  qualifier: FtaDateQualifier;
  yearTo: number | null;
}

export interface FtaCitation {
  id: string;
  sourceId: string | null;
  sourceTitle: string | null;
  page: string | null;
  text: string | null;
}

export interface FtaEvent {
  type: string;
  label: string | null;
  date: FtaDate | null;
  place: string | null;
  value: string | null;
  note: string | null;
  citations: FtaCitation[];
}

export interface FtaPerson {
  id: string;
  name: string;
  given: string | null;
  surname: string | null;
  suffix: string | null;
  altNames: string[];
  sex: 'M' | 'F' | 'U';
  birth: { date: FtaDate | null; place: string | null } | null;
  death: { date: FtaDate | null; place: string | null } | null;
  living: boolean;
  famc: string[];
  fams: string[];
  events: FtaEvent[];
  notes: string[];
  citationCount: number;
  mediaIds: string[];
  primaryMediaId: string | null;
  mediaCount: number;
}

export interface FtaFamily {
  key: string;
  husband: string | null;
  wife: string | null;
  children: string[];
  events: FtaEvent[];
}

export interface FtaSource {
  id: string;
  title: string | null;
  author: string | null;
  publication: string | null;
}

export interface FtaTree {
  rootId: string;
  people: FtaPerson[];
  families: FtaFamily[];
  byId: Map<string, FtaPerson>;
  familyByKey: Map<string, FtaFamily>;
  sources: Map<string, FtaSource>;
  /** Direct ancestors of rootId -> generation depth (0 = root, 1 = parents, ...). */
  ancestorGen: Map<string, number>;
  /** Undirected family-link distance from rootId. */
  steps: Map<string, number>;
}
