/*!
 * Shared editorial theme CSS variables & portrait cache for OAKS ports of
 * hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell).
 */

import type { OaksPluginContext, ThemeMode } from '@oaksjs/plugin';
import type { FtaPerson } from './types.js';

/** Returns light or dark editorial theme CSS custom properties. */
export function editorialThemeCss(theme: ThemeMode): string {
  if (theme === 'dark') {
    return `
      :root {
        color-scheme: dark;
        --fta-paper: #0f172a;
        --fta-paper-deep: #1e293b;
        --fta-surface: #1e293b;
        --fta-ink: #f1f5f9;
        --fta-ink-soft: #94a3b8;
        --fta-sea: #5aa3c7;
        --fta-sea-bg: rgba(90, 163, 199, 0.18);
        --fta-heather: #a48cc9;
        --fta-heather-bg: rgba(164, 140, 201, 0.18);
        --fta-kelp: #d9ac52;
        --fta-kelp-bg: rgba(217, 172, 82, 0.18);
        --fta-rule: #334155;
        --fta-font-serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
        --fta-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      }
    `;
  }
  return `
    :root {
      color-scheme: light;
      --fta-paper: #ffffff;
      --fta-paper-deep: #f8fafc;
      --fta-surface: #ffffff;
      --fta-ink: #0f172a;
      --fta-ink-soft: #475569;
      --fta-sea: #2f6a86;
      --fta-sea-bg: rgba(47, 106, 134, 0.11);
      --fta-heather: #6b5a86;
      --fta-heather-bg: rgba(107, 90, 134, 0.11);
      --fta-kelp: #7a5a1e;
      --fta-kelp-bg: rgba(122, 90, 30, 0.11);
      --fta-rule: #e2e8f0;
      --fta-font-serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
      --fta-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
  `;
}

export interface PortraitCache {
  get(personId: string): string | null;
  preload(
    ctx: OaksPluginContext<'hub'>,
    people: FtaPerson[],
    limit?: number,
    signal?: AbortSignal,
  ): Promise<boolean>;
  clear(): void;
}

/** Creates an in-memory portrait object URL cache with bounded concurrency and cleanup. */
export function createPortraitCache(): PortraitCache {
  const byMediaId = new Map<string, string | null>();
  const personToMedia = new Map<string, string>();
  const pending = new Set<string>();

  return {
    get(personId: string): string | null {
      const mid = personToMedia.get(personId);
      if (!mid) return null;
      return byMediaId.get(mid) ?? null;
    },

    async preload(
      ctx: OaksPluginContext<'hub'>,
      people: FtaPerson[],
      limit = 64,
      signal?: AbortSignal,
    ): Promise<boolean> {
      const toFetch: Array<{ personId: string; mediaId: string }> = [];
      for (const p of people) {
        if (!p.primaryMediaId) continue;
        personToMedia.set(p.id, p.primaryMediaId);
        if (!byMediaId.has(p.primaryMediaId) && !pending.has(p.primaryMediaId)) {
          toFetch.push({ personId: p.id, mediaId: p.primaryMediaId });
          if (toFetch.length >= limit) break;
        }
      }
      if (toFetch.length === 0 || signal?.aborted) return false;

      let loadedAny = false;
      const concurrency = 6;
      let idx = 0;

      const worker = async () => {
        while (idx < toFetch.length && !signal?.aborted) {
          const item = toFetch[idx++]!;
          if (pending.has(item.mediaId) || byMediaId.has(item.mediaId)) continue;
          pending.add(item.mediaId);
          try {
            const url = await ctx.getMediaObjectUrl(item.mediaId, {
              maxWidth: 180,
              maxHeight: 180,
              signal,
            });
            if (signal?.aborted) {
              if (url && url.startsWith('blob:')) {
                try {
                  URL.revokeObjectURL(url);
                } catch {
                  // ignore
                }
              }
              return;
            }
            byMediaId.set(item.mediaId, url);
            loadedAny = true;
          } catch {
            if (!signal?.aborted) {
              byMediaId.set(item.mediaId, null);
            }
          } finally {
            pending.delete(item.mediaId);
          }
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(concurrency, toFetch.length) }, () => worker()),
      );
      return loadedAny && !signal?.aborted;
    },

    clear() {
      for (const url of byMediaId.values()) {
        if (url && url.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore
          }
        }
      }
      byMediaId.clear();
      personToMedia.clear();
      pending.clear();
    },
  };
}
