"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useKept } from "@/lib/store";

const NAV = [
  { href: "/", label: "Designs", on: (p: string) => p === "/" },
  { href: "/apps/", label: "Apps", on: (p: string) => p.startsWith("/apps") },
  { href: "/kept/", label: "Kept", on: (p: string) => p.startsWith("/kept") },
  { href: "/a-z/", label: "Index", on: (p: string) => p.startsWith("/a-z") },
];

export function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label="Commonplace, home">
      Common<i className="pt" aria-hidden="true" />place
    </Link>
  );
}

function Search() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQ = pathname === "/" ? params.get("q") ?? "" : "";
  const [q, setQ] = useState(urlQ);
  const [small, setSmall] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setQ(urlQ), [urlQ]);

  useEffect(() => {
    const mq = matchMedia("(max-width: 860px)");
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener("change", on);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(t.tagName) && !document.querySelector(".viewer")) {
        e.preventDefault();
        ref.current?.focus();
      } else if (e.key === "Escape" && t === ref.current) ref.current?.blur();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      mq.removeEventListener("change", on);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const submit = (value: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = new URLSearchParams(pathname === "/" ? window.location.search : "");
      if (value.trim()) next.set("q", value.trim());
      else next.delete("q");
      next.delete("d");
      const qs = next.toString();
      const url = `/${qs ? `?${qs}` : ""}`;
      if (pathname === "/") router.replace(url, { scroll: false });
      else router.push(url);
    }, 160);
  };

  return (
    <label className="search">
      <input
        ref={ref}
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          submit(e.target.value);
        }}
        placeholder={small ? "Search" : "Search titles, tags, people"}
        autoComplete="off"
        aria-label="Search designs"
      />
      <kbd>/</kbd>
    </label>
  );
}

export default function Header() {
  const pathname = usePathname();
  const kept = useKept();
  return (
    <header className="top">
      <div className="top-in">
        <Wordmark />
        <nav className="nav" aria-label="Primary">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.on(pathname) ? "page" : undefined}>
              {n.label}
              {n.label === "Kept" && kept.length > 0 && <span className="kc num">{kept.length}</span>}
            </Link>
          ))}
        </nav>
        <Suspense fallback={<label className="search"><input type="search" placeholder="Search titles, tags, people" aria-label="Search designs" readOnly /></label>}>
          <Search />
        </Suspense>
      </div>
    </header>
  );
}
