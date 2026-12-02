"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { type AppEntry, type CaptionHit, cap, fmt, loadApps, loadCaptions, platformName, screenUrl, useLoad } from "@/lib/data";
import { useQuery } from "@/lib/query";
import { Img } from "./Grid";
import { type ScreenItem, ScreenViewer } from "./Viewer";

/** Grows a visible count as a sentinel nears the viewport. */
export function useMore(total: number, page = 60) {
  const [shown, setShown] = useState(page);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setShown(page), [total, page]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShown((s) => Math.min(s + page, total)), { rootMargin: "1200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [total, page, shown]);
  return { shown, sentinel: shown < total ? <div ref={ref} className="more-row" aria-hidden /> : null };
}

export function Shot({ s, label, onOpen }: { s: ScreenItem; label?: string; onOpen: () => void }) {
  return (
    <figure className="shot">
      <div className={`im ${s.platform === "mobile" ? "mobile" : "web"}`} onClick={onOpen}>
        <Img src={screenUrl(s.appId, s.file)} alt={s.caption} />
      </div>
      <p>
        <span className="n num">{s.i + 1}</span>
        <span>
          {label && <span className="from">{label}</span>}
          {s.caption}
        </span>
      </p>
    </figure>
  );
}

function AppRow({ a }: { a: AppEntry }) {
  return (
    <Link className={`app ${a.platform}`} href={`/apps/${a.id}/`}>
      <div>
        <h2>{a.name}</h2>
        <div className="meta">
          {platformName(a.platform)} · <span className="num">{fmt(a.count)}</span> screens
        </div>
        {a.topics.length > 0 && <div className="topics">{a.topics.map(cap).join(", ")}</div>}
        <span className="open">See the screens →</span>
      </div>
      <div className={`strip ${a.platform === "mobile" ? "mobile" : "web"}`}>
        {a.covers.slice(0, a.platform === "mobile" ? 8 : 5).map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c} src={screenUrl(a.id, c)} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
    </Link>
  );
}

export default function AppsView() {
  const { data: apps, error } = useLoad(loadApps);
  const { get, set } = useQuery();
  const urlQ = get("q");
  const [q, setQ] = useState(urlQ);
  useEffect(() => setQ(urlQ), [urlQ]);
  useEffect(() => {
    const t = setTimeout(() => q.trim() !== urlQ && set({ q: q.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const term = urlQ.toLowerCase();
  const [captions, setCaptions] = useState<CaptionHit[] | null>(null);
  useEffect(() => {
    if (term.length >= 2 && !captions) loadCaptions().then(setCaptions);
  }, [term, captions]);

  const matchingApps = useMemo(() => (apps && term ? apps.filter((a) => a.name.toLowerCase().includes(term)) : []), [apps, term]);
  const found: ScreenItem[] = useMemo(() => {
    if (!apps || !captions || term.length < 2) return [];
    const words = term.split(/\s+/).filter(Boolean);
    return captions
      .filter((c) => words.every((w) => c.lc.includes(w)))
      .map((c) => {
        const a = apps[c.app];
        return { appId: a.id, appName: a.name, platform: a.platform, count: a.count, topics: a.topics, i: c.i, file: c.file, caption: c.caption };
      });
  }, [apps, captions, term]);

  const { shown, sentinel } = useMore(found.length, 60);
  const [at, setAt] = useState(-1);
  const total = apps?.reduce((s, a) => s + a.count, 0) ?? 0;

  return (
    <section>
      <div className="vhead">
        <h1>Apps</h1>
        {apps && (
          <p>
            <span className="num">{fmt(total)}</span> screens from <span className="num">{fmt(apps.length)}</span> apps, kept in the order you would meet them.
          </p>
        )}
      </div>
      <label className="field">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a screen: checkout, paywall, empty state" aria-label="Search app screens" />
      </label>

      {error && (
        <div className="empty">
          <b>The apps didn’t load.</b>
          <button onClick={() => window.location.reload()}>Try again</button>.
        </div>
      )}
      {!apps && !error && <div className="loading" />}

      {apps && term.length >= 2 && (
        <>
          {matchingApps.length > 0 && <div>{matchingApps.map((a) => <AppRow key={a.id} a={a} />)}</div>}
          <div className="status">
            {!captions ? (
              <span>Reading the captions…</span>
            ) : (
              <>
                <span>
                  Screens matching “{urlQ}”: <span className="num">{fmt(found.length)}</span>
                </span>
                <button onClick={() => setQ("")}>Clear</button>
              </>
            )}
          </div>
          {captions && found.length === 0 && (
            <div className="empty">
              <b>No screen is described that way.</b>
              Try a plainer word: “login” rather than “authentication”.
            </div>
          )}
          <div className="screens found">
            {found.slice(0, shown).map((s, k) => (
              <Shot key={`${s.appId}:${s.i}`} s={s} label={s.appName} onOpen={() => setAt(k)} />
            ))}
          </div>
          {sentinel}
        </>
      )}

      {apps && term.length < 2 && <div>{apps.map((a) => <AppRow key={a.id} a={a} />)}</div>}

      {at >= 0 && found[at] && (
        <ScreenViewer s={found[at]} pos={at} total={found.length} onPrev={() => setAt((i) => Math.max(0, i - 1))} onNext={() => setAt((i) => Math.min(found.length - 1, i + 1))} onClose={() => setAt(-1)} />
      )}
    </section>
  );
}
