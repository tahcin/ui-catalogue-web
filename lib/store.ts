"use client";

import { useSyncExternalStore } from "react";

/** Kept pieces, by entry number, newest first. Stored in this browser only. */
const KEY = "cp.kept.v1";
const EMPTY: number[] = [];

let state: number[] = EMPTY;
let ready = false;
const subs = new Set<() => void>();

function read(): number[] {
  if (!ready) {
    ready = true;
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (Array.isArray(v)) state = v.filter((x) => typeof x === "number");
    } catch {}
  }
  return state;
}

function write(next: number[]) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      ready = false;
      read();
      f();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

export function useKept() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Toggles a piece and returns whether it is now kept. */
export function toggleKept(no: number): boolean {
  const cur = read();
  const has = cur.includes(no);
  write(has ? cur.filter((x) => x !== no) : [no, ...cur]);
  return !has;
}

/** One small message at the foot of the page. */
export function toast(html: string) {
  window.dispatchEvent(new CustomEvent("cp:toast", { detail: html }));
}
