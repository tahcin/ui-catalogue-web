"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cap, fmt, loadApps, loadScreens, platformName, useLoad } from "@/lib/data";
import { useQuery } from "@/lib/query";
import { Shot, useMore } from "./AppsView";
import { type ScreenItem, ScreenViewer } from "./Viewer";

export default function AppView({ id }: { id: string }) {
  const { data: apps } = useLoad(loadApps);
  const { data: screens, error } = useLoad(() => loadScreens(id), [id]);
  const { get, set } = useQuery();
  const [q, setQ] = useState("");
  const app = apps?.find((a) => a.id === id);

  const items: ScreenItem[] = useMemo(() => {
    if (!app || !screens) return [];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return screens
      .filter((s) => words.every((w) => s.caption.toLowerCase().includes(w)))
      .map((s) => ({ appId: app.id, appName: app.name, platform: app.platform, count: app.count, topics: app.topics, i: s.i, file: s.file, caption: s.caption }));
  }, [app, screens, q]);

  const { shown, sentinel } = useMore(items.length, 60);
  const iParam = get("i");
  const at = iParam === "" ? -1 : items.findIndex((s) => s.i === Number(iParam) - 1);
  const go = (k: number) => items[k] && set({ i: String(items[k].i + 1) });

  return (
    <section>
      <Link className="back" href="/apps/">
        ← All apps
      </Link>
      <div className="vhead">
        <h1>{app?.name ?? " "}</h1>
        {app && (
          <p>
            {platformName(app.platform)} · <span className="num">{fmt(app.count)}</span> screens
            {app.topics.length > 0 && <> · {app.topics.map(cap).join(", ")}</>}
          </p>
        )}
      </div>
      {app && (
        <label className="field">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${app.name}’s screens`} aria-label={`Search ${app.name} screens`} />
        </label>
      )}
      {error && (
        <div className="empty">
          <b>These screens didn’t load.</b>
          <button onClick={() => window.location.reload()}>Try again</button>.
        </div>
      )}
      {!screens && !error && <div className="loading" />}
      {screens && items.length === 0 && (
        <div className="empty">
          <b>No screen here is described that way.</b>
          <button onClick={() => setQ("")}>Show all {app ? fmt(app.count) : ""} screens</button>.
        </div>
      )}
      <div className={`screens ${app?.platform === "mobile" ? "mobile" : "web"}`}>
        {items.slice(0, shown).map((s, k) => (
          <Shot key={s.i} s={s} onOpen={() => set({ i: String(items[k].i + 1) }, { push: true })} />
        ))}
      </div>
      {sentinel}

      {at >= 0 && (
        <ScreenViewer s={items[at]} pos={at} total={items.length} onPrev={() => go(at - 1)} onNext={() => go(at + 1)} onClose={() => set({ i: null })} />
      )}
    </section>
  );
}
