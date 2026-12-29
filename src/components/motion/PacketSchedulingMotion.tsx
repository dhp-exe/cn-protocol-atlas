import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

type SchedMode = "priority" | "rr" | "wfq";

interface SchedBeat {
  title: string;
  activeQueue: number | null;
  transmitting: { id: string; cls: "H" | "M" | "L"; color: string } | null;
  q0: string[];
  q1: string[];
  q2: string[];
  departed: string[];
  telemetry: string;
}

const PRIORITY_BEATS: SchedBeat[] = [
  {
    title: "t = 0 · ARRIVALS 1(H) & 2(L)",
    activeQueue: 0,
    transmitting: { id: "1H", cls: "H", color: "var(--accent)" },
    q0: [],
    q1: ["2L"],
    q2: [],
    departed: [],
    telemetry: "Packet 1(H) arrives first and immediately enters the output link. Packet 2(L) queues behind it.",
  },
  {
    title: "t = 1 · 3(H) ARRIVES WHILE 1(H) TRANSMITS",
    activeQueue: 0,
    transmitting: { id: "3H", cls: "H", color: "var(--accent)" },
    q0: [],
    q1: ["2L"],
    q2: [],
    departed: ["1H"],
    telemetry: "1(H) departs. 3(H) arrived during slot 1 so High Priority dispatches 3(H) ahead of queued 2(L).",
  },
  {
    title: "t = 2 · HIGH QUEUE EMPTY → 2(L) STARTS (NON-PREEMPTIVE!)",
    activeQueue: 1,
    transmitting: { id: "2L", cls: "L", color: "var(--link)" },
    q0: ["4H"],
    q1: ["5L"],
    q2: [],
    departed: ["1H", "3H"],
    telemetry: "At t=2 High queue was empty, so 2(L) starts transmitting. When 4(H) arrives mid-slot, 2(L) CANNOT be preempted!",
  },
  {
    title: "t = 3 · 4(H) DEPARTS BEFORE 5(L)",
    activeQueue: 0,
    transmitting: { id: "4H", cls: "H", color: "var(--accent)" },
    q0: [],
    q1: ["5L"],
    q2: [],
    departed: ["1H", "3H", "2L"],
    telemetry: "Once 2(L) finishes, High queue is checked first: 4(H) transmits ahead of 5(L).",
  },
  {
    title: "t = 4 · FINAL ORDER: 1, 3, 2, 4, 5",
    activeQueue: 1,
    transmitting: { id: "5L", cls: "L", color: "var(--link)" },
    q0: [],
    q1: [],
    q2: [],
    departed: ["1H", "3H", "2L", "4H", "5L"],
    telemetry: "Non-preemptive priority departure order for arrivals 1H, 2L, 3H, 4H, 5L is 1 → 3 → 2 → 4 → 5.",
  },
];

const RR_BEATS: SchedBeat[] = [
  {
    title: "CYCLE 1 · POINTER AT CLASS 1",
    activeQueue: 0,
    transmitting: { id: "A1", cls: "H", color: "var(--accent)" },
    q0: ["A2", "A3"],
    q1: ["B1", "B2"],
    q2: ["C1"],
    departed: [],
    telemetry: "Round Robin scans queues cyclically: serves 1 packet (A1) from Class 1, then advances pointer.",
  },
  {
    title: "CYCLE 1 · POINTER AT CLASS 2",
    activeQueue: 1,
    transmitting: { id: "B1", cls: "M", color: "var(--link)" },
    q0: ["A2", "A3"],
    q1: ["B2"],
    q2: ["C1"],
    departed: ["A1"],
    telemetry: "Pointer moves to Class 2 and serves B1 (work-conserving: empty classes are skipped immediately).",
  },
  {
    title: "CYCLE 1 · POINTER AT CLASS 3",
    activeQueue: 2,
    transmitting: { id: "C1", cls: "L", color: "var(--series-1)" },
    q0: ["A2", "A3"],
    q1: ["B2"],
    q2: [],
    departed: ["A1", "B1"],
    telemetry: "Pointer serves C1 from Class 3. Class 3 is now empty and will be skipped in Cycle 2.",
  },
  {
    title: "CYCLE 2 · SKIPS EMPTY CLASS 3 → A2, B2, A3",
    activeQueue: 0,
    transmitting: { id: "A2", cls: "H", color: "var(--accent)" },
    q0: ["A3"],
    q1: ["B2"],
    q2: [],
    departed: ["A1", "B1", "C1"],
    telemetry: "Cycle 2 wraps back to Class 1 (A2), then Class 2 (B2), skipping empty Class 3.",
  },
];

const WFQ_BEATS: SchedBeat[] = [
  {
    title: "WFQ (w₁=3, w₂=2, w₃=1) · SHARE = wᵢ / Σwⱼ",
    activeQueue: 0,
    transmitting: { id: "C1·1", cls: "H", color: "var(--accent)" },
    q0: ["C1·2", "C1·3"],
    q1: ["C2·1", "C2·2"],
    q2: ["C3·1"],
    departed: [],
    telemetry: "Class 1 receives 3/6 = 50% bandwidth share, Class 2 gets 2/6 = 33%, Class 3 gets 1/6 = 17%.",
  },
  {
    title: "WEIGHTED DISPATCH · CLASS 1 (3 SLOTS)",
    activeQueue: 0,
    transmitting: { id: "C1·2", cls: "H", color: "var(--accent)" },
    q0: ["C1·3"],
    q1: ["C2·1", "C2·2"],
    q2: ["C3·1"],
    departed: ["C1·1"],
    telemetry: "Class 1 dispatches proportional weight 3 before rotating to Class 2.",
  },
  {
    title: "WEIGHTED DISPATCH · CLASS 2 (2 SLOTS)",
    activeQueue: 1,
    transmitting: { id: "C2·1", cls: "M", color: "var(--link)" },
    q0: [],
    q1: ["C2·2"],
    q2: ["C3·1"],
    departed: ["C1·1", "C1·2", "C1·3"],
    telemetry: "Class 2 receives 2 weighted transmission turns (33.3% link share).",
  },
  {
    title: "WEIGHTED DISPATCH · CLASS 3 (1 SLOT)",
    activeQueue: 2,
    transmitting: { id: "C3·1", cls: "L", color: "var(--series-1)" },
    q0: [],
    q1: [],
    q2: [],
    departed: ["C1·1", "C1·2", "C1·3", "C2·1", "C2·2"],
    telemetry: "Class 3 receives 1 turn (16.7% share). WFQ generalizes Round Robin with minimum bandwidth guarantees per class.",
  },
];

export function PacketSchedulingMotion() {
  const uid = useId();
  const [mode, setMode] = useState<SchedMode>("priority");
  const beats = mode === "priority" ? PRIORITY_BEATS : mode === "rr" ? RR_BEATS : WFQ_BEATS;

  const {
    containerRef,
    step,
    isPlaying,
    speed,
    setSpeed,
    togglePlay,
    next,
    prev,
    reset,
  } = useMotionTimeline({ totalSteps: beats.length, intervalMs: 1700 });

  const cur = beats[Math.min(step, beats.length - 1)];
  const queueRows =
    mode === "priority"
      ? [
          { name: "High Priority", items: cur.q0, color: "var(--accent)" },
          { name: "Low Priority", items: cur.q1, color: "var(--link)" },
        ]
      : [
          {
            name: mode === "wfq" ? "Class 1 (w=3 · 50%)" : "Class 1",
            items: cur.q0,
            color: "var(--accent)",
          },
          {
            name: mode === "wfq" ? "Class 2 (w=2 · 33%)" : "Class 2",
            items: cur.q1,
            color: "var(--link)",
          },
          {
            name: mode === "wfq" ? "Class 3 (w=1 · 17%)" : "Class 3",
            items: cur.q2,
            color: "var(--series-1)",
          },
        ];

  const pointerY = cur.activeQueue !== null ? 46 + cur.activeQueue * 40 : 46;

  return (
    <div className="figure-band ed-block" ref={containerRef}>
      <div className="motion-bar">
        <span className="fig-title">
          Motion 4.2 — Packet Scheduling Disciplines (Priority · RR · WFQ)
        </span>
        <div className="fig-controls">
          <select
            aria-label="Scheduling policy"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as SchedMode);
              reset();
            }}
          >
            <option value="priority">Priority (Non-Preemptive: 1H,2L,3H,4H,5L)</option>
            <option value="rr">Round Robin (Work-Conserving)</option>
            <option value="wfq">Weighted Fair Queuing (3:2:1)</option>
          </select>
          <MotionControls
            isPlaying={isPlaying}
            step={Math.min(step, beats.length - 1)}
            totalSteps={beats.length}
            speed={speed}
            onTogglePlay={togglePlay}
            onPrev={prev}
            onNext={next}
            onReset={reset}
            onSpeedChange={setSpeed}
          />
        </div>
      </div>

      <div className="svg-stage">
        <svg
          viewBox="0 0 700 176"
          style={{ minWidth: "600px" }}
          role="img"
          aria-labelledby={`${uid}-t ${uid}-d`}
        >
          <title id={`${uid}-t`}>Packet Scheduling Motion Diagram</title>
          <desc id={`${uid}-d`}>
            Animated comparison of Non-Preemptive Priority, Round Robin, and Weighted Fair Queuing packet schedulers.
          </desc>
          <rect width="100%" height="100%" fill="var(--paper)" />

          <text
            x="20"
            y="18"
            fill="var(--ink)"
            fontSize="10.5"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            {cur.title}
          </text>

          {/* Queues */}
          {queueRows.map((q, qi) => {
            const ry = 32 + qi * 40;
            const active = cur.activeQueue === qi;
            return (
              <g key={q.name}>
                <text
                  x="20"
                  y={ry + 18}
                  fill={active ? q.color : "var(--muted)"}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight={active ? "700" : "600"}
                >
                  {q.name}
                </text>
                <rect
                  x="156"
                  y={ry}
                  width="174"
                  height="28"
                  rx="2"
                  fill="var(--paper-2)"
                  stroke={active ? q.color : "var(--rule-solid)"}
                  strokeWidth={active ? 1.5 : 1}
                />
                {q.items.map((item, idx) => (
                  <g
                    key={item}
                    className="m-token"
                    style={{
                      transform: `translate3d(${278 - idx * 54}px, ${ry + 3}px, 0)`,
                    }}
                  >
                    <rect
                      width="48"
                      height="22"
                      rx="2"
                      fill="var(--paper)"
                      stroke={q.color}
                      strokeWidth="1.2"
                    />
                    <text
                      x="24"
                      y="14.5"
                      textAnchor="middle"
                      fill={q.color}
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                      fontWeight="700"
                    >
                      {item}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* Scheduler Selector Arm (compositor transform) */}
          <g
            className="m-token"
            style={{ transform: `translate3d(342px, ${pointerY}px, 0)` }}
          >
            <polygon points="0,-6 12,0 0,6" fill="var(--accent)" />
          </g>
          <rect
            x="362"
            y="32"
            width="92"
            height="108"
            rx="3"
            fill="var(--paper)"
            stroke="var(--ink)"
          />
          <text
            x="408"
            y="84"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            {mode === "priority" ? "PRIORITY" : mode === "rr" ? "ROUND ROBIN" : "WFQ 3:2:1"}
          </text>
          <text
            x="408"
            y="99"
            textAnchor="middle"
            fill="var(--soft)"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
          >
            SCHEDULER
          </text>

          {/* Output Link + Transmitting Packet */}
          <line x1="454" y1="86" x2="680" y2="86" stroke="var(--ink)" strokeWidth="1.6" />
          <text
            x="568"
            y="44"
            textAnchor="middle"
            fill="var(--soft)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            TRANSMITTING ON LINK
          </text>
          {cur.transmitting && (
            <g style={{ transform: "translate3d(474px, 56px, 0)" }}>
              <g key={cur.transmitting.id} className="m-badge-enter">
                <rect
                  width="62"
                  height="24"
                  rx="3"
                  fill="var(--accent-tint)"
                  stroke={cur.transmitting.color}
                  strokeWidth="1.5"
                />
                <text
                  x="31"
                  y="15.5"
                  textAnchor="middle"
                  fill={cur.transmitting.color}
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  {cur.transmitting.id}
                </text>
              </g>
            </g>
          )}

          {/* Departed Sequence Strip */}
          <text
            x="474"
            y="112"
            fill="var(--soft)"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            DEPARTED:
          </text>
          <text
            x="474"
            y="130"
            fill="var(--ink)"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            {cur.departed.length ? cur.departed.join(" → ") : "—"}
          </text>
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{Math.min(step, beats.length - 1) + 1}/{beats.length}]</strong> {cur.telemetry}
      </div>
    </div>
  );
}
