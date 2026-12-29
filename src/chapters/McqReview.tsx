import { useMemo, useState } from "react";
import { McqStimulus } from "../components/McqStimulus";
import { MCQ_BANK, type McqItem } from "../data/mcqBank";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

type McqTab = McqItem["ch"] | "all";

interface McqReviewProps {
  onZoom: (d: SlideDiagramMeta) => void;
}

const TABS: { id: McqTab; label: string }[] = [
  { id: "ch02", label: "02 Application (13)" },
  { id: "ch03", label: "03 Transport (13)" },
  { id: "ch04", label: "04 Data Plane (13)" },
  { id: "ch05", label: "05 Control Plane (13)" },
  { id: "ch06", label: "06 Link (5)" },
  { id: "ch07", label: "07 Wireless (5)" },
  { id: "ch08", label: "08 Security (5)" },
  { id: "all", label: "All (67)" },
];

export function McqReview({ onZoom }: McqReviewProps) {
  const [activeCh, setActiveCh] = useState<McqTab>("ch02");
  const [visualOnly, setVisualOnly] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [orders, setOrders] = useState<Partial<Record<McqTab, number[]>>>({});

  const visibleList = useMemo(() => {
    const base = activeCh === "all" ? MCQ_BANK : MCQ_BANK.filter((q) => q.ch === activeCh);
    const customOrder = orders[activeCh];
    const ordered = customOrder ? customOrder.map((id) => MCQ_BANK[id]) : base;
    return visualOnly ? ordered.filter((q) => Boolean(q.stimulus)) : ordered;
  }, [activeCh, orders, visualOnly]);

  let answered = 0;
  let correct = 0;
  for (const q of visibleList) {
    if (answers[q.id] !== undefined) {
      answered++;
      if (answers[q.id] === q.ans) correct++;
    }
  }

  const handleShuffle = () => {
    const baseIds = (activeCh === "all" ? MCQ_BANK : MCQ_BANK.filter((q) => q.ch === activeCh)).map((q) => q.id);
    for (let i = baseIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [baseIds[i], baseIds[j]] = [baseIds[j], baseIds[i]];
    }
    setOrders((prev) => ({ ...prev, [activeCh]: baseIds }));
  };

  const handleReset = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of visibleList) {
        delete next[q.id];
      }
      return next;
    });
  };

  return (
    <section className="ch-band" id="review" aria-labelledby="h-review">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num" style={{ color: "var(--ink)" }}>R</span>
          <h2 id="h-review">Chapter Review Questions</h2>
        </div>
        <div className="fig-controls">
          <span className="mcq-score">
            Score: {correct} / {answered} ({visibleList.length} Qs)
          </span>
          <button
            type="button"
            className={`btn-flat${visualOnly ? " is-active" : ""}`}
            aria-pressed={visualOnly}
            onClick={() => setVisualOnly((v) => !v)}
          >
            Visual Only (12)
          </button>
          <button type="button" className="btn-flat" onClick={handleShuffle}>
            Shuffle
          </button>
          <button type="button" className="btn-flat" onClick={handleReset}>
            Reset Chapter
          </button>
        </div>
      </div>

      <div className="tabs-bar" role="tablist" aria-label="Chapter review tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeCh === t.id}
            onClick={() => setActiveCh(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {visibleList.length === 0 ? (
        <div className="fig-telemetry" style={{ padding: "14px 0" }}>
          No image-based questions in this foundation chapter — switch to Core Chapters 02–05 or All (67), or turn off Visual Only.
        </div>
      ) : (
        <div className="mcq-grid ed-block">
          {visibleList.map((q, i) => {
            const picked = answers[q.id];
            const done = picked !== undefined;
            return (
              <article key={q.id} className="mcq-item">
                <div className="mcq-meta">
                  <span>
                    {q.ch.toUpperCase()} · Q{i + 1}
                    {q.stimulus && <span className="mcq-vis-tag">IMAGE EXAM</span>}
                  </span>
                  <span>{done ? (picked === q.ans ? "✓ Correct" : "✗ Incorrect") : ""}</span>
                </div>
                {q.stimulus && <McqStimulus stimulus={q.stimulus} onZoom={onZoom} />}
                <div className="mcq-q">{q.q}</div>
                <div className="mcq-opts">
                  {q.opts.map((opt, oi) => {
                    let cls = "mcq-opt";
                    let pre = `${String.fromCharCode(65 + oi)}. `;
                    if (done) {
                      if (oi === q.ans) {
                        cls += " is-ok";
                        pre = `✓ ${pre}`;
                      } else if (oi === picked) {
                        cls += " is-bad";
                        pre = `✗ ${pre}`;
                      }
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={cls}
                        disabled={done}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      >
                        {pre}
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {done && <div className="mcq-exp">{q.exp}</div>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
