"use client";

import { useEffect, useState } from "react";

/** Media lives in the standalone copy, pinned to one commit so links never move. */
export const MEDIA_BASE =
  "https://raw.githubusercontent.com/tahcin/ui-catalogue-archive/44604e4e33daaf2dd11e58e119872b6d556901aa/media";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type Design = {
  /** Entry number: 1 is the oldest piece, so numbers never change as new ones are added. */
  no: number;
  id: string;
  title: string;
  desc: string;
  section: string;
  category: string;
  creator: string;
  creatorUrl: string;
  source: string;
  tags: string[];
  file: string;
  poster: string;
  w: number;
  h: number;
  dur: number;
  date: string;
  video: boolean;
};

export type AppEntry = {
  idx: number;
  id: string;
  name: string;
  platform: string;
  count: number;
  topics: string[];
  covers: string[];
};

export type Screen = { i: number; file: string; caption: string };

export type Catalogue = {
  designs: Design[]; // newest first
  byNo: Map<number, Design>;
  tags: string[];
  tagCounts: Map<string, number>;
  sections: { name: string; count: number }[];
  creators: number;
};

export const SECTION_ORDER = ["Sites", "UI Elements", "Graphic", "Motion", "Apps & Screenshots", "Ads"];

export const designUrl = (rel: string) => `${MEDIA_BASE}/designs/${rel}`;
export const screenUrl = (appId: string, rel: string) => `${MEDIA_BASE}/apps/${appId}/${rel}`;
export const designThumb = (d: Design) => designUrl(d.poster || d.file);

const cache = new Map<string, Promise<unknown>>();
function load<T>(path: string, parse: (raw: unknown) => T): Promise<T> {
  let p = cache.get(path) as Promise<T> | undefined;
  if (!p) {
    p = fetch(`${BASE_PATH}/data/${path}`)
      .then((r) => {
        if (!r.ok) throw new Error(`${path}: ${r.status}`);
        return r.json();
      })
      .then(parse);
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p;
}

type RawDesign = [string, string, string, string, string, string, string, string, number[], string, string, number, number, number, string];

export const loadCatalogue = () =>
  load("designs.json", (raw): Catalogue => {
    const r = raw as { tags: string[]; tagCounts: number[]; designs: RawDesign[] };
    const n = r.designs.length;
    const designs = r.designs.map((x, idx): Design => {
      const file = x[9];
      return {
        no: n - idx,
        id: x[0],
        title: x[1],
        desc: x[2],
        section: x[3],
        category: x[4],
        creator: x[5],
        creatorUrl: x[6],
        source: x[7],
        tags: x[8].map((t) => r.tags[t]),
        file,
        poster: x[10],
        w: x[11] || 1200,
        h: x[12] || 900,
        dur: x[13],
        date: x[14],
        video: /\.(mp4|webm)$/i.test(file),
      };
    });
    const counts = new Map<string, number>();
    designs.forEach((d) => counts.set(d.section, (counts.get(d.section) ?? 0) + 1));
    return {
      designs,
      byNo: new Map(designs.map((d) => [d.no, d])),
      tags: r.tags,
      tagCounts: new Map(r.tags.map((t, i) => [t, r.tagCounts[i]])),
      sections: SECTION_ORDER.filter((s) => counts.has(s)).map((name) => ({ name, count: counts.get(name)! })),
      creators: new Set(designs.map((d) => d.creator).filter(Boolean)).size,
    };
  });

type RawApp = [string, string, string, number, string[], string[], string];

export const loadApps = () =>
  load("apps.json", (raw) =>
    (raw as RawApp[]).map((a, idx): AppEntry => ({ idx, id: a[0], name: a[1], platform: a[2], count: a[3], topics: a[4], covers: a[5] })),
  );

export const loadScreens = (appId: string) =>
  load(`apps/${appId}.json`, (raw) => (raw as [string, string][]).map(([file, caption], i): Screen => ({ i, file, caption })));

export type CaptionHit = { app: number; i: number; caption: string; file: string; lc: string };
export const loadCaptions = () =>
  load("captions.json", (raw) =>
    (raw as [number, number, string, string][]).map(([app, i, caption, file]): CaptionHit => ({ app, i, caption, file, lc: caption.toLowerCase() })),
  );

/** Subscribe a component to an async loader. */
export function useLoad<T>(fn: (() => Promise<T>) | null, deps: unknown[] = []): { data: T | null; error: string | null } {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  useEffect(() => {
    if (!fn) return;
    let live = true;
    fn().then(
      (data) => live && setState({ data, error: null }),
      (e: Error) => live && setState({ data: null, error: e.message }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export const fmt = (n: number) => n.toLocaleString("en-US");
export const clock = (s: number) => {
  s = Math.round(s);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export const spoken = (s: number) => {
  s = Math.round(s);
  if (s < 60) return `${s} ${s === 1 ? "second" : "seconds"}`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m} min${r ? ` ${r} s` : ""}`;
};
export const longDate = (d: string) =>
  d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const platformName = (p: string) => (p === "mobile" ? "Mobile app" : "Web app");
