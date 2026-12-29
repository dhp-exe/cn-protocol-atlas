import { useCallback, useEffect, useRef, useState } from "react";
import { Masthead } from "./components/Masthead";
import { SlideLightbox } from "./components/SlideLightbox";
import type { SlideDiagramMeta } from "./data/slideDiagrams";
import { Ch02Application } from "./chapters/Ch02Application";
import { Ch03Transport } from "./chapters/Ch03Transport";
import { Ch04DataPlane } from "./chapters/Ch04DataPlane";
import { Ch05ControlPlane } from "./chapters/Ch05ControlPlane";
import { Ch06Link } from "./chapters/Ch06Link";
import { Ch07Wireless } from "./chapters/Ch07Wireless";
import { Ch08Security } from "./chapters/Ch08Security";
import { ProtocolMatrix } from "./chapters/ProtocolMatrix";
import { FormulaIndex } from "./chapters/FormulaIndex";
import { McqReview } from "./chapters/McqReview";

function getRenderedScheme(): "light" | "dark" {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const c = meta?.content;
  if (c === "light" || c === "dark") return c;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const [filterQuery, setFilterQuery] = useState("");
  const [matchSummary, setMatchSummary] = useState("");
  const [activeDiagram, setActiveDiagram] = useState<SlideDiagramMeta | null>(null);

  const handleToggleTheme = useCallback(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) return;
    const sysCurrent = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const target = getRenderedScheme() === "dark" ? "light" : "dark";
    try {
      if (target !== sysCurrent) {
        localStorage.setItem("cn-color-scheme", target);
        meta.content = target;
      } else {
        localStorage.removeItem("cn-color-scheme");
        meta.content = "light dark";
      }
    } catch {
      meta.content = target;
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "cn-color-scheme") {
        const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        if (meta) {
          meta.content = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark";
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Keyword filter over chapter bands and editorial blocks
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const q = filterQuery.trim().toLowerCase();
    const bands = Array.from(root.querySelectorAll<HTMLElement>(".ch-band"));
    const allBlocks = Array.from(root.querySelectorAll<HTMLElement>(".ed-block"));

    if (!q) {
      bands.forEach((b) => b.classList.remove("is-filtered-out"));
      allBlocks.forEach((bl) => bl.classList.remove("is-filtered-out"));
      setMatchSummary("");
      return;
    }

    let matchedBands = 0;
    for (const band of bands) {
      const blocks = Array.from(band.querySelectorAll<HTMLElement>(".ed-block"));
      let anyBlock = false;
      for (const bl of blocks) {
        const hit = (bl.textContent ?? "").toLowerCase().includes(q);
        bl.classList.toggle("is-filtered-out", !hit);
        if (hit) anyBlock = true;
      }
      const headText = (band.querySelector(".ch-head")?.textContent ?? "").toLowerCase();
      const bandHit = anyBlock || headText.includes(q);
      band.classList.toggle("is-filtered-out", !bandHit);
      if (bandHit) matchedBands++;
    }
    setMatchSummary(`${matchedBands}/${bands.length}`);
  }, [filterQuery]);

  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <marker id="arr-m" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--muted)" />
          </marker>
          <marker id="arr-a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--accent)" />
          </marker>
          <marker id="arr-l" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--link)" />
          </marker>
          <marker id="arr-s1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--series-1)" />
          </marker>
        </defs>
      </svg>

      <Masthead
        filterQuery={filterQuery}
        onFilterChange={setFilterQuery}
        matchSummary={matchSummary}
        onToggleTheme={handleToggleTheme}
      />

      <main className="poster" id="poster" ref={mainRef}>
        <div className="poster-title-band">
          <h1>Computer Networks — Protocol &amp; Architecture Atlas</h1>
          <span className="poster-kicker">
            Core: 02–05 &nbsp;·&nbsp; Foundations: 06–08 &nbsp;·&nbsp; 16 Lecture Diagrams &amp; 6 Motion Simulators
          </span>
        </div>

        <Ch02Application onZoom={setActiveDiagram} />
        <Ch03Transport onZoom={setActiveDiagram} />
        <Ch04DataPlane onZoom={setActiveDiagram} />
        <Ch05ControlPlane onZoom={setActiveDiagram} />
        <Ch06Link onZoom={setActiveDiagram} />
        <Ch07Wireless onZoom={setActiveDiagram} />
        <Ch08Security onZoom={setActiveDiagram} />
        <ProtocolMatrix />
        <FormulaIndex />
        <McqReview onZoom={setActiveDiagram} />
      </main>

      <SlideLightbox diagram={activeDiagram} onClose={() => setActiveDiagram(null)} />
    </>
  );
}

export default App;
