"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { type Design, clock, designThumb, designUrl } from "@/lib/data";
import { toast, toggleKept } from "@/lib/store";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function keepWithNote(d: Design) {
  const k = toggleKept(d.no);
  toast(k ? `Kept <u>${esc(d.title)}</u>` : "Removed from Kept");
  return k;
}

export function Img({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      ref={(el) => {
        if (el?.complete && el.naturalWidth) el.classList.add("ld");
      }}
      onLoad={(e) => e.currentTarget.classList.add("ld")}
    />
  );
}

const Piece = memo(function Piece({ d, kept, onOpen }: { d: Design; kept: boolean; onOpen: (d: Design) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement | null>(null);

  const enter = () => {
    if (!d.video || matchMedia("(hover: none)").matches) return;
    const f = frame.current!;
    if (!video.current) {
      const v = document.createElement("video");
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = "auto";
      v.src = designUrl(d.file);
      v.addEventListener("playing", () => f.classList.add("playing"));
      f.appendChild(v);
      video.current = v;
    }
    video.current.play().catch(() => {});
  };
  const leave = () => {
    const v = video.current;
    if (!v) return;
    v.pause();
    frame.current?.classList.remove("playing");
    try {
      v.currentTime = 0;
    } catch {}
  };

  return (
    <article className={`piece${kept ? " kept" : ""}`}>
      <div
        ref={frame}
        className="frame"
        style={{ aspectRatio: `${d.w} / ${Math.min(Math.max(d.h, d.w * 0.4), d.w * 1.8)}` }}
        onClick={() => onOpen(d)}
        onMouseEnter={enter}
        onMouseLeave={leave}
      >
        <Img src={designThumb(d)} />
      </div>
      <div className="cap">
        <h3 onClick={() => onOpen(d)}>
          <span>{d.title}</span>
        </h3>
        <div className="side">
          <span className="no num">{d.no}</span>
          <button className="keep" onClick={() => keepWithNote(d)}>
            {kept ? "Kept" : "Keep"}
          </button>
        </div>
        <div className="by">
          {d.creator && (
            <>
              {d.creatorUrl ? (
                <a href={d.creatorUrl} target="_blank" rel="noopener">
                  {d.creator}
                </a>
              ) : (
                d.creator
              )}{" "}
              ·{" "}
            </>
          )}
          {d.video ? `Video, ${clock(d.dur)}` : "Still"}
        </div>
      </div>
    </article>
  );
});

function useColumns() {
  const [n, setN] = useState(4);
  useEffect(() => {
    const on = () => {
      const w = window.innerWidth;
      setN(w >= 1280 ? 4 : w >= 860 ? 3 : 2);
    };
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return n;
}

const PAGE = 48;

/** Masonry columns that fill as you scroll. */
export default function Grid({ list, kept, onOpen }: { list: Design[]; kept: Set<number>; onOpen: (d: Design) => void }) {
  const n = useColumns();
  const [shown, setShown] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => setShown(PAGE), [list]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShown((s) => Math.min(s + PAGE, list.length)), { rootMargin: "1400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [list.length]);

  const cols = useMemo(() => {
    const out: Design[][] = Array.from({ length: n }, () => []);
    const h = new Array(n).fill(0);
    list.slice(0, shown).forEach((d) => {
      let c = 0;
      for (let i = 1; i < n; i++) if (h[i] < h[c] - 0.01) c = i;
      out[c].push(d);
      h[c] += Math.min(Math.max(d.h / d.w, 0.4), 1.8) + 0.22;
    });
    return out;
  }, [list, shown, n]);

  return (
    <>
      <div className="grid">
        {cols.map((col, i) => (
          <div className="col" key={i}>
            {col.map((d) => (
              <Piece key={d.no} d={d} kept={kept.has(d.no)} onOpen={onOpen} />
            ))}
          </div>
        ))}
      </div>
      {shown < list.length && <div ref={sentinel} className="more-row" aria-hidden />}
    </>
  );
}
