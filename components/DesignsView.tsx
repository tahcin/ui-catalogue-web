"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { type Design, fmt, loadCatalogue, useLoad } from "@/lib/data";
import { searchDesigns } from "@/lib/search";
import { useQuery } from "@/lib/query";
import { useKept } from "@/lib/store";
import Grid from "./Grid";
import { DesignViewer } from "./Viewer";

const FEATURED = ["Dark mode", "Micro interaction", "3D render", "AI", "Landing page", "Buttons", "Cards", "Navigation", "Hero", "Icons"];

export default function DesignsView() {
  const { data: cat, error } = useLoad(loadCatalogue);
  const { get, set } = useQuery();
  const kept = useKept();
  const keptSet = useMemo(() => new Set(kept), [kept]);

  const q = get("q");
  const section = get("s");
  const tagsParam = get("t");
  const tags = useMemo(() => (tagsParam ? tagsParam.split("|") : []), [tagsParam]);

  const list = useMemo(() => {
    if (!cat) return [];
    const base = q.trim() ? searchDesigns(cat, q.trim()) : cat.designs;
    return base.filter((d) => (!section || d.section === section) && tags.every((t) => d.tags.includes(t)));
  }, [cat, q, section, tags]);

  const toggleTag = (t: string) => {
    const next = tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t];
    set({ t: next.join("|") || null });
  };
  const clear = () => set({ q: null, s: null, t: null });

  // Viewer: ?d=<entry number>. Opening pushes history so Back closes it.
  const pushed = useRef(false);
  const dNo = Number(get("d")) || 0;
  const open = useCallback(
    (d: Design) => {
      pushed.current = true;
      set({ d: String(d.no) }, { push: true });
    },
    [set],
  );
  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else set({ d: null });
  }, [set]);
  useEffect(() => {
    if (!dNo) pushed.current = false;
  }, [dNo]);

  const current = cat && dNo ? cat.byNo.get(dNo) ?? null : null;
  const walk = current && list.some((x) => x.no === current.no) ? list : cat?.designs ?? [];
  const pos = current ? walk.findIndex((x) => x.no === current.no) : -1;
  const go = (i: number) => walk[i] && set({ d: String(walk[i].no) });
  const leaveTo = (patch: Record<string, string | null>) => {
    pushed.current = false;
    set({ d: null, q: null, s: null, t: null, ...patch });
    window.scrollTo(0, 0);
  };

  const bits: string[] = [];
  if (section) bits.push(section);
  if (tags.length) bits.push(`tagged ${tags.join(" and ")}`);
  if (q) bits.push(`matching “${q}”`);
  const filtered = bits.length > 0;
  const chips = [...new Set([...tags, ...FEATURED])];

  return (
    <section>
      {!filtered && (
        <p className="lede">
          Other people’s best interfaces, copied out, credited, and <em>kept</em>.
        </p>
      )}
      <div className="headings" role="group" aria-label="Headings" style={filtered ? { marginTop: 30 } : undefined}>
        <button aria-pressed={!section} onClick={() => set({ s: null })}>
          Everything<span className="c num">{cat ? fmt(cat.designs.length) : ""}</span>
        </button>
        {cat?.sections.map((s) => (
          <button key={s.name} aria-pressed={section === s.name} onClick={() => set({ s: s.name })}>
            {s.name}
            <span className="c num">{fmt(s.count)}</span>
          </button>
        ))}
      </div>
      <div className="tagline">
        <span className="lbl">Tagged</span>
        {chips.map((t) => (
          <button key={t} className="chip" aria-pressed={tags.includes(t)} onClick={() => toggleTag(t)}>
            {t}
          </button>
        ))}
        <Link className="chip more" href="/a-z/">
          All {cat ? fmt(cat.tags.length) : ""} tags in the index →
        </Link>
      </div>
      <div className="status">
        {filtered ? (
          <>
            <span>
              {bits.join(", ")}: <span className="num">{fmt(list.length)}</span> {list.length === 1 ? "piece" : "pieces"}
            </span>
            <button onClick={clear}>Clear</button>
          </>
        ) : (
          <span>Newest first</span>
        )}
      </div>

      {error && (
        <div className="empty">
          <b>The catalogue didn’t load.</b>
          Check your connection and <button onClick={() => window.location.reload()}>try again</button>.
        </div>
      )}
      {!cat && !error && <div className="loading" />}
      {cat && list.length === 0 && (
        <div className="empty">
          <b>Nothing filed under that combination.</b>
          Try removing a tag, or look it up in the <Link href="/a-z/">index</Link>.
        </div>
      )}
      {cat && list.length > 0 && <Grid list={list} kept={keptSet} onOpen={open} />}

      {cat && current && (
        <DesignViewer
          d={current}
          cat={cat}
          pos={pos}
          total={walk.length}
          onPrev={() => go(pos - 1)}
          onNext={() => go(pos + 1)}
          onClose={close}
          onJump={(d) => set({ d: String(d.no) })}
          onTag={(t) => leaveTo({ t })}
          onSection={(s) => leaveTo({ s })}
          onCreator={(c) => leaveTo({ q: c })}
        />
      )}
    </section>
  );
}
