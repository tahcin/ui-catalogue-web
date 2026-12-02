"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Catalogue,
  type Design,
  cap,
  designThumb,
  designUrl,
  fmt,
  longDate,
  platformName,
  screenUrl,
  spoken,
} from "@/lib/data";
import { useKept } from "@/lib/store";
import { keepWithNote } from "./Grid";

export type ScreenItem = { appId: string; appName: string; platform: string; count: number; topics: string[]; i: number; file: string; caption: string };

type Common = { pos: number; total: number; onPrev: () => void; onNext: () => void; onClose: () => void };

function useViewerKeys({ onPrev, onNext, onClose, onKeep }: { onPrev: () => void; onNext: () => void; onClose: () => void; onKeep?: () => void }) {
  const fns = useRef({ onPrev, onNext, onClose, onKeep });
  fns.current = { onPrev, onNext, onClose, onKeep };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "Escape") fns.current.onClose();
      else if (e.key === "ArrowRight") fns.current.onNext();
      else if (e.key === "ArrowLeft") fns.current.onPrev();
      else if ((e.key === "k" || e.key === "K") && !e.metaKey && !e.ctrlKey) fns.current.onKeep?.();
    };
    window.addEventListener("keydown", onKey);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = o;
    };
  }, []);
}

function Bar({ pos, total, onPrev, onNext, onClose }: Common) {
  return (
    <div className="v-bar">
      <button onClick={onClose} aria-label="Close">
        ←&ensp;Back <span className="esc">&nbsp;Esc</span>
      </button>
      <div className="v-nav">
        <button onClick={onPrev} disabled={pos <= 0} aria-label="Previous">
          ←
        </button>
        <span className="pos num">
          {fmt(pos + 1)} of {fmt(total)}
        </span>
        <button onClick={onNext} disabled={pos >= total - 1} aria-label="Next">
          →
        </button>
      </div>
    </div>
  );
}

export function DesignViewer({
  d,
  cat,
  onTag,
  onSection,
  onCreator,
  onJump,
  ...nav
}: Common & {
  d: Design;
  cat: Catalogue;
  onTag: (t: string) => void;
  onSection: (s: string) => void;
  onCreator: (c: string) => void;
  onJump: (d: Design) => void;
}) {
  const kept = useKept();
  const isKept = kept.includes(d.no);
  const [animate, setAnimate] = useState(false);
  const info = useRef<HTMLElement>(null);

  useEffect(() => {
    setAnimate(false);
    info.current?.scrollTo(0, 0);
  }, [d.no]);

  const keep = () => {
    setAnimate(true);
    keepWithNote(d);
  };
  useViewerKeys({ ...nav, onKeep: keep });

  const more = useMemo(() => (d.creator ? cat.designs.filter((x) => x.creator === d.creator && x.no !== d.no).slice(0, 4) : []), [cat, d]);

  return (
    <div className={`viewer${isKept ? " is-kept" : ""}${animate ? " animate" : ""}`} role="dialog" aria-modal="true" aria-label={d.title}>
      <div className="v-stage">
        <Bar {...nav} />
        {d.video ? (
          <video key={d.no} className="m" src={designUrl(d.file)} poster={d.poster ? designUrl(d.poster) : undefined} autoPlay muted loop playsInline controls width={d.w} height={d.h} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={d.no} className="m" alt={d.title} src={designUrl(d.file)} width={d.w} height={d.h} />
        )}
      </div>
      <aside className="v-info" ref={info}>
        <div className="filed">
          Filed under <button onClick={() => onSection(d.section)}>{d.section}</button>
          {d.category && <> › {d.category}</>}
        </div>
        <div className="v-title">
          <i className="margin" />
          <h2>
            <span>{d.title}</span>
          </h2>
        </div>
        {d.creator && (
          <div className="v-credit">
            By{" "}
            {d.creatorUrl ? (
              <a href={d.creatorUrl} target="_blank" rel="noopener">
                {d.creator}
              </a>
            ) : (
              <button onClick={() => onCreator(d.creator)}>{d.creator}</button>
            )}
          </div>
        )}
        {d.desc && <p className="v-desc">{d.desc}</p>}
        <div className="v-actions">
          <button className="btn keep" onClick={keep}>
            {isKept ? "Kept" : "Keep"} <kbd>K</kbd>
          </button>
          {(d.source || d.creatorUrl) && (
            <a className="btn" href={d.source || d.creatorUrl} target="_blank" rel="noopener">
              View the original
            </a>
          )}
        </div>
        <dl className="facts">
          <dt>Format</dt>
          <dd>{d.video ? `Video, ${spoken(d.dur)}` : "Still image"}</dd>
          <dt>Size</dt>
          <dd className="num">
            {fmt(d.w)} × {fmt(d.h)}
          </dd>
          {d.date && (
            <>
              <dt>Added</dt>
              <dd>{longDate(d.date)}</dd>
            </>
          )}
          <dt>Entry</dt>
          <dd className="num">{fmt(d.no)}</dd>
        </dl>
        {d.tags.length > 0 && (
          <div className="v-tags">
            Indexed under{" "}
            {d.tags.map((t, i) => (
              <span key={t}>
                <a
                  href={`?t=${encodeURIComponent(t)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onTag(t);
                  }}
                >
                  {t}
                </a>
                {i < d.tags.length - 1 ? ", " : "."}
              </span>
            ))}
          </div>
        )}
        {more.length > 0 && (
          <div className="v-more">
            <h3>
              More by{" "}
              <button onClick={() => onCreator(d.creator)} style={{ color: "var(--ink-2)" }}>
                {d.creator}
              </button>
            </h3>
            <ul>
              {more.map((m) => (
                <li key={m.no}>
                  <button onClick={() => onJump(m)}>
                    <div className="th">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={designThumb(m)} alt="" loading="lazy" />
                    </div>
                    <div className="tt">{m.title}</div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

export function ScreenViewer({ s, ...nav }: Common & { s: ScreenItem }) {
  useViewerKeys(nav);
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={s.caption}>
      <div className="v-stage">
        <Bar {...nav} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={`${s.appId}${s.i}`} className="m" alt={s.caption} src={screenUrl(s.appId, s.file)} />
      </div>
      <aside className="v-info">
        <div className="filed">
          <Link href={`/apps/${s.appId}/`}>{s.appName}</Link> · {platformName(s.platform)}
        </div>
        <p className="v-shot-cap">{s.caption}</p>
        <dl className="facts">
          <dt>Screen</dt>
          <dd className="num">
            {fmt(s.i + 1)} of {fmt(s.count)}
          </dd>
          {s.topics.length > 0 && (
            <>
              <dt>Flows</dt>
              <dd>{s.topics.map(cap).join(", ")}</dd>
            </>
          )}
        </dl>
        <div className="v-actions">
          <a className="btn" href={screenUrl(s.appId, s.file)} target="_blank" rel="noopener">
            Full size
          </a>
        </div>
      </aside>
    </div>
  );
}
