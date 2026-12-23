/*!
 * Ancestor Lives Timeline — OAKS v1 plugin controller
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

import type {
  ExportFormat,
  HubData,
  InitPayload,
  OaksPluginCallbacks,
  OaksPluginContext,
  SettingsValues,
  ThemeMode,
} from '@oaksjs/plugin';
import { createRenderController, isCancelledError, mergeSettings } from '@oaksjs/plugin/helpers';
import {
  createPortraitCache,
  editorialThemeCss,
  escapeHtml,
  hubToFtaTree,
  initialsOf,
  lineOf,
  type FtaTree,
} from 'family-tree-analysis-core';
import { exportTimeline } from './export.js';
import { getStrings } from './i18n.js';
import { buildLives, getTimelinePalette, renderLivesSvg, type LifeBar } from './lives-chart.js';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  parseGenerations,
  parseMarkerSet,
  parseSortMode,
} from './settings.js';
import pluginCss from './styles.css';

const STYLE_ELEMENT_ID = 'fta-lives-style';

/** Creates an isolated OAKS v1 lifecycle callback instance for Ancestor Lives Timeline. */
export function createAncestorLivesTimelineCallbacks(): OaksPluginCallbacks<'hub'> {
  let ctxRef: OaksPluginContext<'hub'> | null = null;
  let locale = 'en';
  let theme: ThemeMode = 'light';
  let rootPersonId: string | null = null;
  let selectedPersonId: string | null = null;
  let hoveredN: number | null = null;
  let settings: SettingsValues = { ...DEFAULT_SETTINGS };
  let loadFailed = false;

  let rawHub: HubData = { people: [], families: [] };
  let tree: FtaTree | null = null;
  let lives: LifeBar[] = [];
  const portraits = createPortraitCache();
  const renderCtrl = createRenderController();

  function currentGens(): number {
    return parseGenerations(settings);
  }

  function currentMarkers() {
    return parseMarkerSet(settings);
  }

  function currentSort() {
    return parseSortMode(settings);
  }

  function rootDisplayName(): string {
    return tree?.byId.get(tree.rootId)?.name ?? '';
  }

  function activeLife(): LifeBar | null {
    if (hoveredN !== null) {
      return lives.find((l) => l.n === hoveredN) ?? null;
    }
    if (selectedPersonId) {
      return lives.find((l) => l.id === selectedPersonId) ?? null;
    }
    return lives[0] ?? null;
  }

  function rebuild(): void {
    if (rawHub.people.length === 0) {
      tree = null;
      lives = [];
      return;
    }
    tree = hubToFtaTree(rawHub, rootPersonId);
    lives = buildLives(tree, tree.rootId, currentGens(), currentSort());
  }

  async function fetchData(ctx: OaksPluginContext<'hub'>, signal: AbortSignal): Promise<boolean> {
    const pid = rootPersonId ?? selectedPersonId;
    loadFailed = false;
    if (!pid) {
      rawHub = { people: [], families: [] };
      rebuild();
      return true;
    }
    try {
      const res = await ctx.getAncestors({ personId: pid, generations: currentGens() }, { signal });
      if (signal.aborted) return false;
      rawHub = res.data;
      rebuild();
      return true;
    } catch (err) {
      if (isCancelledError(err) || signal.aborted) return false;
      rawHub = { people: [], families: [] };
      rebuild();
      loadFailed = true;
      return true;
    }
  }

  function renderInspectorMarkup(life: LifeBar | null): string {
    const s = getStrings(locale);
    if (!life) {
      return `<div class="lt-inspector-empty">${escapeHtml(s.hoverHint)}</div>`;
    }
    const url = portraits.get(life.id);
    const avatar = url
      ? `<img class="lt-face" src="${escapeHtml(url)}" alt="" />`
      : `<span class="lt-face lt-face-init" aria-hidden="true">${escapeHtml(initialsOf(life.name))}</span>`;
    const startStr = `${life.estimatedStart ? '~' : ''}${life.start}`;
    const endStr = life.living ? s.present : `${life.estimatedEnd ? '~' : ''}${life.end}`;
    const age = life.end - life.start;
    const ageStr = !life.estimatedStart && !life.estimatedEnd && age >= 0 ? ` (${age})` : '';
    const line = lineOf(life.n, locale);

    return `
      <div class="lt-inspector-inner">
        ${avatar}
        <div class="lt-inspector-text">
          <div class="lt-inspector-main">
            <strong>${escapeHtml(life.name)}</strong>
            <span class="lt-years">${escapeHtml(startStr)}–${escapeHtml(endStr)}${escapeHtml(ageStr)}</span>
            ${life.place ? `<span class="lt-place">· ${escapeHtml(life.place)}</span>` : ''}
          </div>
          <div class="lt-inspector-meta">
            ${escapeHtml(s.genLabel(life.gen))}${life.gen > 0 ? ` · ${escapeHtml(line)}` : ''}
          </div>
        </div>
        ${
          life.id !== rootPersonId
            ? `<button type="button" class="lt-btn" id="lt-focus-root" data-root="${escapeHtml(life.id)}">${escapeHtml(s.focusRoot)}</button>`
            : ''
        }
      </div>
    `;
  }

  function getApp(): HTMLElement | null {
    return typeof document === 'undefined' ? null : document.getElementById('app');
  }

  function bindInspectorButton(): void {
    const app = getApp();
    const btn = app?.querySelector<HTMLButtonElement>('#lt-focus-root');
    if (btn) {
      btn.onclick = () => {
        const id = btn.dataset.root;
        if (id) ctxRef?.setRootPerson(id);
      };
    }
  }

  function updateInspectorInPlace(): void {
    const app = getApp();
    const inspectorEl = app?.querySelector<HTMLElement>('#lt-inspector');
    if (!inspectorEl) return;
    inspectorEl.innerHTML = renderInspectorMarkup(activeLife());
    bindInspectorButton();
  }

  function updateBarHighlightInPlace(): void {
    const app = getApp();
    if (!app) return;
    const palette = getTimelinePalette(theme);
    for (const bar of Array.from(app.querySelectorAll<SVGGElement>('.lt-bar'))) {
      const pid = bar.dataset.personId ?? '';
      const n = Number(bar.dataset.n);
      const baseOpacity = bar.dataset.baseOpacity ?? '0.88';
      const isActive = hoveredN === n || (selectedPersonId !== null && selectedPersonId === pid);
      bar.classList.toggle('is-active', isActive);
      const rect = bar.querySelector<SVGRectElement>('.lt-bar-rect');
      if (rect) {
        rect.setAttribute('opacity', isActive ? '1' : baseOpacity);
        if (isActive) {
          rect.setAttribute('stroke', palette.highlight);
          rect.setAttribute('stroke-width', '1.8');
        } else {
          rect.removeAttribute('stroke');
          rect.removeAttribute('stroke-width');
        }
      }
    }
  }

  function ensureStyles(): void {
    if (typeof document === 'undefined') return;
    let styleEl = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ELEMENT_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `${editorialThemeCss(theme)}\n${pluginCss}`;
    document.documentElement.dataset.theme = theme;
  }

  function mountView(): void {
    const app = getApp();
    if (!app) return;

    ensureStyles();

    const s = getStrings(locale);
    const rootName = rootDisplayName();
    const { svg } = renderLivesSvg({
      lives,
      markerSet: currentMarkers(),
      locale,
      theme,
      selectedId: selectedPersonId,
      hoveredN,
    });

    const emptyMessage = loadFailed
      ? s.loadError
      : !rootPersonId && !selectedPersonId
        ? s.noRoot
        : s.empty;

    app.innerHTML = `
      <div class="lt-root">
        <div class="lt-infobar">
          <span class="lt-summary">${escapeHtml(s.summary(rootName, lives.length, currentGens()))}</span>
          <div class="lt-legend">
            <span class="lt-swatch"><i style="background:var(--fta-sea)"></i>${escapeHtml(s.paternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-heather)"></i>${escapeHtml(s.maternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-sea);opacity:0.45"></i>${escapeHtml(s.estimated)}</span>
          </div>
        </div>
        <div class="lt-scroll">
          <div class="lt-wrap">
            <div class="lt-chart-box">
              ${
                lives.length > 0
                  ? svg
                  : `<div class="lt-empty"${loadFailed ? ' role="alert"' : ''}>${escapeHtml(emptyMessage)}</div>`
              }
            </div>
          </div>
        </div>
        <footer class="lt-inspector" id="lt-inspector" aria-live="polite">
          ${renderInspectorMarkup(activeLife())}
        </footer>
      </div>
    `;

    bindInspectorButton();

    for (const bar of Array.from(app.querySelectorAll<SVGGElement>('.lt-bar'))) {
      const pid = bar.dataset.personId!;
      const n = Number(bar.dataset.n);
      bar.onmouseenter = () => {
        hoveredN = n;
        updateBarHighlightInPlace();
        updateInspectorInPlace();
      };
      bar.onmouseleave = () => {
        if (hoveredN === n) hoveredN = null;
        updateBarHighlightInPlace();
        updateInspectorInPlace();
      };
      bar.onclick = () => {
        selectedPersonId = pid;
        updateBarHighlightInPlace();
        updateInspectorInPlace();
        ctxRef?.selectPerson(pid);
      };
      bar.ondblclick = () => {
        ctxRef?.setRootPerson(pid);
      };
      bar.onkeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectedPersonId = pid;
          updateBarHighlightInPlace();
          updateInspectorInPlace();
          ctxRef?.selectPerson(pid);
        }
      };
    }
  }

  async function hydratePortraits(
    ctx: OaksPluginContext<'hub'>,
    signal: AbortSignal,
  ): Promise<void> {
    if (!tree || lives.length === 0 || signal.aborted) return;
    const people = lives
      .map((l) => tree!.byId.get(l.id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const changed = await portraits.preload(ctx, people, 48, signal);
    if (changed && !signal.aborted) {
      updateInspectorInPlace();
    }
  }

  return {
    async onInit(init: InitPayload, ctx) {
      ctxRef = ctx;
      locale = init.locale;
      theme = init.theme;
      rootPersonId = init.rootPersonId;
      selectedPersonId = init.selectedPersonId;
      settings = mergeSettings(DEFAULT_SETTINGS, init.settings);

      const token = renderCtrl.begin();
      const completed = await fetchData(ctx, token.signal);
      if (completed && token.isCurrent()) {
        mountView();
        void hydratePortraits(ctx, token.signal);
      }

      return {
        settingsSchema: buildSettingsSchema(locale),
        supportedExports: ['svg', 'png', 'print-html'] satisfies ExportFormat[],
      };
    },

    async onRootPersonChange(personId, ctx) {
      rootPersonId = personId;
      hoveredN = null;
      const token = renderCtrl.begin();
      const completed = await fetchData(ctx, token.signal);
      if (completed && token.isCurrent()) {
        mountView();
        void hydratePortraits(ctx, token.signal);
      }
    },

    onSelectedPersonChange(personId) {
      selectedPersonId = personId;
      updateBarHighlightInPlace();
      updateInspectorInPlace();
    },

    async onSettingsChange(next, ctx) {
      const prevGens = currentGens();
      settings = mergeSettings(DEFAULT_SETTINGS, next);
      const token = renderCtrl.begin();
      if (currentGens() > prevGens || rawHub.people.length === 0) {
        const completed = await fetchData(ctx, token.signal);
        if (!completed || !token.isCurrent()) return;
      } else {
        rebuild();
      }
      mountView();
      void hydratePortraits(ctx, token.signal);
    },

    onLocaleChange(nextLocale, ctx) {
      locale = nextLocale;
      ctx.setSettingsSchema(buildSettingsSchema(locale));
      mountView();
    },

    onThemeChange(nextTheme) {
      theme = nextTheme;
      mountView();
    },

    async onExport(format, options) {
      return exportTimeline(format, options, {
        lives,
        markerSet: currentMarkers(),
        locale,
        theme,
        rootName: rootDisplayName(),
        generations: currentGens(),
      });
    },

    onDestroy() {
      renderCtrl.cancel();
      portraits.clear();
      if (typeof document !== 'undefined') {
        document.getElementById(STYLE_ELEMENT_ID)?.remove();
      }
      ctxRef = null;
    },
  };
}
