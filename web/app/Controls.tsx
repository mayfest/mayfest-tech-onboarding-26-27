"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import pages from "./course.json";
export default function Controls() {
  const [q, set] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    document.documentElement.dataset.theme =
      localStorage.getItem("course-theme") || "dark";
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") set("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const hits = pages.filter((p) =>
    [p.title, p.label, p.desc, ...p.sections.flat()]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <div className="controls">
      <input
        ref={input}
        aria-label="Search lessons"
        placeholder="⌕   Search lessons…     ⌘K"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {q && (
        <div className="hits">
          {hits.length
            ? hits.map((p) => (
                <Link
                  key={p.id}
                  onClick={() => set("")}
                  href={"/instructions/" + p.group + "/" + p.id}
                >
                  {p.label}
                </Link>
              ))
            : "No matching lessons"}
        </div>
      )}
      <button
        aria-label="Toggle theme"
        onClick={() => {
          const t =
            document.documentElement.dataset.theme === "light"
              ? "dark"
              : "light";
          document.documentElement.dataset.theme = t;
          localStorage.setItem("course-theme", t);
        }}
      >
        ◐
      </button>
    </div>
  );
}
