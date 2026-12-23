/*!
 * Ancestor Lives Timeline — Localization strings
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */

export interface TimelineStrings {
  title: string;
  chartAriaLabel: string;
  summary: (rootName: string, count: number, gens: number) => string;
  paternal: string;
  maternal: string;
  estimated: string;
  present: string;
  hoverHint: string;
  genLabel: (g: number) => string;
  focusRoot: string;
  empty: string;
  noRoot: string;
  loadError: string;
  secDisplay: string;
  fGens: string;
  fMarkers: string;
  fSort: string;
  optWorld: string;
  optUk: string;
  optPoland: string;
  optUs: string;
  optNone: string;
  sortGen: string;
  sortChrono: string;
}

/** Returns localized UI strings for the given BCP-47 locale (Polish or English fallback). */
export function getStrings(locale: string): TimelineStrings {
  if (locale.startsWith('pl')) {
    return {
      title: 'Oś czasu życia przodków',
      chartAriaLabel: 'Oś czasu długości życia przodków',
      summary: (rootName: string, count: number, gens: number) =>
        `${rootName ? `${rootName} · ` : ''}${count} osób · do ${gens} pokoleń`,
      paternal: 'Linia ojca',
      maternal: 'Linia matki',
      estimated: 'Szacowane',
      present: 'obecnie',
      hoverHint:
        'Najedź na pasek lub kliknij osobę, aby zobaczyć szczegóły. Podwójne kliknięcie ustawia osobę jako główną.',
      genLabel: (g: number) => (g === 0 ? 'osoba główna' : `pokolenie ${g}`),
      focusRoot: 'Ustaw jako osobę główną',
      empty: 'Brak bezpośrednich przodków z zapisanymi datami urodzenia lub śmierci.',
      noRoot: 'Wybierz osobę w drzewie, aby wyświetlić oś czasu życia przodków.',
      loadError: 'Nie udało się wczytać danych przodków z bieżącego źródła.',
      secDisplay: 'Wyświetlanie osi czasu',
      fGens: 'Liczba pokoleń',
      fMarkers: 'Znaczniki historyczne',
      fSort: 'Kolejność pasków',
      optWorld: 'Świat (ogólne)',
      optUk: 'Wielka Brytania i Irlandia (spisy)',
      optPoland: 'Polska i Europa Środkowa',
      optUs: 'Stany Zjednoczone',
      optNone: 'Brak znaczników',
      sortGen: 'Według pokoleń (Ahnentafel)',
      sortChrono: 'Chronologicznie (rok urodzenia)',
    };
  }
  return {
    title: 'Ancestor Lives Timeline',
    chartAriaLabel: 'Ancestor lives timeline',
    summary: (rootName: string, count: number, gens: number) =>
      `${rootName ? `${rootName} · ` : ''}${count} ${count === 1 ? 'life' : 'lives'} · up to ${gens} generations`,
    paternal: "Father's side",
    maternal: "Mother's side",
    estimated: 'Estimated',
    present: 'present',
    hoverHint:
      'Hover or click any lifespan bar to inspect details. Double-click to show the chart for that ancestor.',
    genLabel: (g: number) => (g === 0 ? 'root person' : `generation ${g}`),
    focusRoot: 'Show chart for this person',
    empty: 'No direct ancestors with recorded birth or death dates.',
    noRoot: 'Select a person in your family tree to view their ancestor lives timeline.',
    loadError: 'Could not load ancestor data from the current source.',
    secDisplay: 'Timeline Options',
    fGens: 'Generations',
    fMarkers: 'Historical markers',
    fSort: 'Row order',
    optWorld: 'World (General)',
    optUk: 'British & Irish (Censuses)',
    optPoland: 'Polish & Central European',
    optUs: 'United States',
    optNone: 'None',
    sortGen: 'By generation (Ahnentafel)',
    sortChrono: 'Chronological (birth year)',
  };
}
