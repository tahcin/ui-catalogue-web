"use client";

import { useEffect, useRef, useState } from "react";

function Toast() {
  const [html, setHtml] = useState("");
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const show = (e: Event) => {
      setHtml((e as CustomEvent<string>).detail);
      setOn(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOn(false), 2200);
    };
    window.addEventListener("cp:toast", show);
    return () => window.removeEventListener("cp:toast", show);
  }, []);
  return <div className={`toast${on ? " on" : ""}`} role="status" aria-live="polite" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function Footer() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("cp.theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <>
      <footer>
        <span>Every piece here is credited to the person who made it. The copy is ours; the work is theirs.</span>
        <span className="links">
          <a href="https://github.com/Danil0v3s/ui-catalogue" target="_blank" rel="noopener">Source of the collection</a>
          <button onClick={flip}>{dark ? "Light pages" : "Dark pages"}</button>
        </span>
      </footer>
      <Toast />
    </>
  );
}
