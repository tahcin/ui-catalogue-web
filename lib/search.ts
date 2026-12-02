"use client";

import MiniSearch from "minisearch";
import type { Catalogue, Design } from "./data";

let index: MiniSearch | null = null;
let indexed: Catalogue | null = null;

function getIndex(cat: Catalogue) {
  if (index && indexed === cat) return index;
  const ms = new MiniSearch({
    idField: "no",
    fields: ["title", "creator", "category", "section", "tagText", "desc"],
    searchOptions: {
      boost: { title: 4, tagText: 2.5, creator: 2.5, category: 2, section: 1.5, desc: 1 },
      prefix: true,
      fuzzy: 0.18,
      combineWith: "AND",
    },
  });
  ms.addAll(cat.designs.map((d) => ({ ...d, tagText: d.tags.join(" ") })));
  index = ms;
  indexed = cat;
  return ms;
}

/** Designs matching a query, best match first. An entry number ("1204") jumps straight to it. */
export function searchDesigns(cat: Catalogue, q: string): Design[] {
  const n = Number(q.replace(/^no\.?\s*/i, ""));
  if (Number.isInteger(n) && cat.byNo.has(n)) return [cat.byNo.get(n)!];
  const ms = getIndex(cat);
  let hits = ms.search(q);
  if (!hits.length) hits = ms.search(q, { combineWith: "OR" });
  return hits.map((h) => cat.byNo.get(h.id as number)!).filter(Boolean);
}
