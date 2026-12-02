"use client";

import Link from "next/link";
import { useMemo } from "react";
import { fmt, loadCatalogue, useLoad } from "@/lib/data";
import { useQuery } from "@/lib/query";
import { useKept } from "@/lib/store";

const AZ = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const LIST_UP_TO = 6;

export default function IndexView() {
  const { data: cat } = useLoad(loadCatalogue);
  const { get, set } = useQuery();
  const kept = useKept();
  const keptSet = useMemo(() => new Set(kept), [kept]);
  const mode = get("by") === "creators" ? "creators" : "tags";

  const groups = useMemo(() => {
    if (!cat) return new Map<string, [string, number[]][]>();
    const map = new Map<string, number[]>();
    for (const d of [...cat.designs].reverse()) {
      const keys = mode === "tags" ? d.tags : d.creator ? [d.creator] : [];
      for (const k of keys) {
        const a = map.get(k);
        if (a) a.push(d.no);
        else map.set(k, [d.no]);
      }
    }
    const keys = [...map.keys()].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
    const g = new Map<string, [string, number[]][]>();
    for (const k of keys) {
      let L = k.normalize("NFD").charAt(0).toUpperCase();
      if (!/[A-Z]/.test(L)) L = "#";
      const arr = g.get(L) ?? [];
      arr.push([k, map.get(k)!]);
      g.set(L, arr);
    }
    return g;
  }, [cat, mode]);

  const count = [...groups.values()].reduce((s, a) => s + a.length, 0);
  const href = (k: string) => (mode === "tags" ? `/?t=${encodeURIComponent(k)}` : `/?q=${encodeURIComponent(k)}`);

  return (
    <section>
      <div className="vhead">
        <h1>Index</h1>
        <p>
          Every {mode === "tags" ? "tag" : "creator"} in the collection{cat && <>, <span className="num">{fmt(count)}</span> in all</>}, with the
          entry numbers of the pieces filed under it. Where there are more than {LIST_UP_TO}, the count is given instead.
        </p>
      </div>
      <div className="ix-tabs">
        <button aria-pressed={mode === "tags"} onClick={() => set({ by: null })}>
          Tags
        </button>
        <button aria-pressed={mode === "creators"} onClick={() => set({ by: "creators" })}>
          Creators
        </button>
      </div>
      <div className="letters">
        {AZ.map((L) =>
          groups.has(L) ? (
            <a
              key={L}
              href={`#ix-${L === "#" ? "num" : L}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`ix-${L === "#" ? "num" : L}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {L}
            </a>
          ) : (
            <span key={L}>{L}</span>
          ),
        )}
      </div>
      {!cat && <div className="loading" />}
      <div className="ix">
        {AZ.filter((L) => groups.has(L)).map((L) => (
          <section key={L}>
            <h2 id={`ix-${L === "#" ? "num" : L}`}>{L}</h2>
            <ul>
              {groups.get(L)!.map(([k, nos]) => (
                <li key={k}>
                  <Link className="t" href={href(k)}>
                    {k}
                  </Link>
                  <span className="loc">
                    ,{" "}
                    {nos.length > LIST_UP_TO ? (
                      <span className="num">{fmt(nos.length)} pieces</span>
                    ) : (
                      nos.map((n, i) => (
                        <span key={n}>
                          <Link className={`num${keptSet.has(n) ? " k" : ""}`} href={`/?d=${n}`}>
                            {n}
                          </Link>
                          {i < nos.length - 1 ? ", " : ""}
                        </span>
                      ))
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
