"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { type Design, fmt, loadCatalogue, useLoad } from "@/lib/data";
import { useQuery } from "@/lib/query";
import { useKept } from "@/lib/store";
import Grid from "./Grid";
import { DesignViewer } from "./Viewer";

export default function KeptView() {
  const { data: cat } = useLoad(loadCatalogue);
  const kept = useKept();
  const keptSet = useMemo(() => new Set(kept), [kept]);
  const { get, set } = useQuery();
  const router = useRouter();

  const list = useMemo(() => (cat ? kept.map((n) => cat.byNo.get(n)).filter((d): d is Design => !!d) : []), [cat, kept]);
  const dNo = Number(get("d")) || 0;
  const current = cat && dNo ? cat.byNo.get(dNo) ?? null : null;
  const walk = current && list.some((x) => x.no === dNo) ? list : current ? [current] : [];
  const pos = walk.findIndex((x) => x.no === dNo);
  const toDesigns = (k: string, v: string) => router.push(`/?${k}=${encodeURIComponent(v)}`);

  return (
    <section className="kept-view">
      <div className="vhead">
        <h1>Kept</h1>
        <p>
          {list.length ? (
            <>
              <span className="num">{fmt(list.length)}</span> {list.length === 1 ? "piece" : "pieces"}, most recently kept first.
            </>
          ) : (
            "Your own short list."
          )}
        </p>
      </div>
      {cat && list.length === 0 && (
        <div className="empty">
          <b>Nothing kept yet.</b>
          Open any piece and choose Keep, or press K. It will be underlined in blue wherever it appears, and collected here. Kept pieces stay in this browser.
        </div>
      )}
      {list.length > 0 && <Grid list={list} kept={keptSet} onOpen={(d) => set({ d: String(d.no) }, { push: true })} />}
      {cat && current && (
        <DesignViewer
          d={current}
          cat={cat}
          pos={pos}
          total={walk.length}
          onPrev={() => walk[pos - 1] && set({ d: String(walk[pos - 1].no) })}
          onNext={() => walk[pos + 1] && set({ d: String(walk[pos + 1].no) })}
          onClose={() => set({ d: null })}
          onJump={(d) => set({ d: String(d.no) })}
          onTag={(t) => toDesigns("t", t)}
          onSection={(s) => toDesigns("s", s)}
          onCreator={(c) => toDesigns("q", c)}
        />
      )}
    </section>
  );
}
