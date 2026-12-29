import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

type HolMode = "fifo" | "voq";

interface PktState {
  id: string;
  label: string;
  dest: 1 | 2 | 3;
  x: number;
  y: number;
  blocked?: boolean;
  delivered?: boolean;
}

const DEST_COLOR: Record<1 | 2 | 3, string> = {
  1: "var(--accent)",
  2: "var(--link)",
  3: "var(--series-1)",
};

const DEST_BG: Record<1 | 2 | 3, string> = {
  1: "var(--accent-tint)",
  2: "var(--paper-2)",
  3: "var(--paper-2)",
};

const FIFO_STEPS: { pkts: PktState[]; out3Idle: boolean; banner: string; telemetry: string }[] = [
  {
    banner: "t = 0 · ARRIVAL",
    out3Idle: false,
    telemetry: "Packets arrive at input queues. Both In 1 head (P1→Out1) and In 3 head (P3→Out1) want Output 1; trailing P4→Out3 sits behind P3.",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 164, y: 36 },
      { id: "p2", label: "→2", dest: 2, x: 112, y: 36 },
      { id: "p3", label: "→1", dest: 1, x: 164, y: 120 },
      { id: "p4", label: "→3", dest: 3, x: 112, y: 120 },
      { id: "p5", label: "→2", dest: 2, x: 164, y: 78 },
    ],
  },
  {
    banner: "t = 1 · CONTENTION + HOL BLOCKING",
    out3Idle: true,
    telemetry: "Crossbar grants Out1 to In 1 (P1 crosses) and Out2 to In 2 (P5 crosses). P3 loses Out1 contention — trapping P4 (→Out3) even though Out3 is IDLE!",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 526, y: 36, delivered: true },
      { id: "p2", label: "→2", dest: 2, x: 164, y: 36 },
      { id: "p5", label: "→2", dest: 2, x: 526, y: 78, delivered: true },
      { id: "p3", label: "→1", dest: 1, x: 164, y: 120, blocked: true },
      { id: "p4", label: "→3", dest: 3, x: 112, y: 120, blocked: true },
    ],
  },
  {
    banner: "t = 2 · DELAYED CROSSING",
    out3Idle: true,
    telemetry: "Out1 frees up: P3 finally crosses to Out1 while P2 advances to Out2. Out3 remained idle for an entire switch cycle.",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 582, y: 36, delivered: true },
      { id: "p2", label: "→2", dest: 2, x: 526, y: 78, delivered: true },
      { id: "p5", label: "→2", dest: 2, x: 582, y: 78, delivered: true },
      { id: "p3", label: "→1", dest: 1, x: 526, y: 36, delivered: true },
      { id: "p4", label: "→3", dest: 3, x: 164, y: 120 },
    ],
  },
  {
    banner: "t = 3 · P4 FINALLY REACHES OUT 3",
    out3Idle: false,
    telemetry: "P4 finally crosses to Out3 one full slot late. Under uniform random traffic, FIFO input HOL blocking limits crossbar throughput to ~58.6%.",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 582, y: 36, delivered: true },
      { id: "p3", label: "→1", dest: 1, x: 526, y: 36, delivered: true },
      { id: "p2", label: "→2", dest: 2, x: 526, y: 78, delivered: true },
      { id: "p5", label: "→2", dest: 2, x: 582, y: 78, delivered: true },
      { id: "p4", label: "→3", dest: 3, x: 526, y: 120, delivered: true },
    ],
  },
];

const VOQ_STEPS: { pkts: PktState[]; out3Idle: boolean; banner: string; telemetry: string }[] = [
  {
    banner: "t = 0 · VIRTUAL OUTPUT QUEUES (VOQ)",
    out3Idle: false,
    telemetry: "Each input maintains separate per-output virtual queues, so P4 (→Out3) is NOT stuck behind P3 (→Out1).",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 164, y: 36 },
      { id: "p2", label: "→2", dest: 2, x: 112, y: 36 },
      { id: "p3", label: "→1", dest: 1, x: 164, y: 120 },
      { id: "p4", label: "→3", dest: 3, x: 112, y: 138 },
      { id: "p5", label: "→2", dest: 2, x: 164, y: 78 },
    ],
  },
  {
    banner: "t = 1 · ZERO HOL BLOCKING (ALL 3 OUTPUTS BUSY)",
    out3Idle: false,
    telemetry: "Scheduler dispatches P1→Out1, P5→Out2, AND P4→Out3 simultaneously in slot 1! Out3 is utilized immediately (up to 100% throughput).",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 526, y: 36, delivered: true },
      { id: "p2", label: "→2", dest: 2, x: 164, y: 36 },
      { id: "p5", label: "→2", dest: 2, x: 526, y: 78, delivered: true },
      { id: "p3", label: "→1", dest: 1, x: 164, y: 120 },
      { id: "p4", label: "→3", dest: 3, x: 526, y: 120, delivered: true },
    ],
  },
  {
    banner: "t = 2 · REMAINING PACKETS CLEAR IN 2 SLOTS",
    out3Idle: false,
    telemetry: "P3→Out1 and P2→Out2 complete in slot 2 (2 slots total vs 3 slots under FIFO input queuing).",
    pkts: [
      { id: "p1", label: "→1", dest: 1, x: 582, y: 36, delivered: true },
      { id: "p3", label: "→1", dest: 1, x: 526, y: 36, delivered: true },
      { id: "p2", label: "→2", dest: 2, x: 526, y: 78, delivered: true },
      { id: "p5", label: "→2", dest: 2, x: 582, y: 78, delivered: true },
      { id: "p4", label: "→3", dest: 3, x: 582, y: 120, delivered: true },
    ],
  },
];

export function HolBlockingMotion() {
  const uid = useId();
  const [mode, setMode] = useState<HolMode>("fifo");
  const steps = mode === "fifo" ? FIFO_STEPS : VOQ_STEPS;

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
  } = useMotionTimeline({ totalSteps: steps.length, intervalMs: 1750 });

  const cur = steps[Math.min(step, steps.length - 1)];

  return (
    <div className="figure-band ed-block" ref={containerRef}>
      <div className="motion-bar">
        <span className="fig-title">
          Motion 4.1 — Input-Port Head-of-Line (HOL) Blocking vs VOQ
        </span>
        <div className="fig-controls">
          <select
            aria-label="Queue discipline"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as HolMode);
              reset();
            }}
          >
            <option value="fifo">FIFO Input Queue (HOL Blocked)</option>
            <option value="voq">Virtual Output Queues (Fix)</option>
          </select>
          <MotionControls
            isPlaying={isPlaying}
            step={Math.min(step, steps.length - 1)}
            totalSteps={steps.length}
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
          viewBox="0 0 700 184"
          style={{ minWidth: "600px" }}
          role="img"
          aria-labelledby={`${uid}-t ${uid}-d`}
        >
          <title id={`${uid}-t`}>Input-Port HOL Blocking Motion Diagram</title>
          <desc id={`${uid}-d`}>
            Animated 3x3 crossbar switch showing input-port HOL blocking under FIFO versus Virtual Output Queues.
          </desc>
          <rect width="100%" height="100%" fill="var(--paper)" />

          {/* Stage Banner */}
          <text
            x="24"
            y="18"
            fill={mode === "fifo" && step === 1 ? "var(--accent)" : "var(--ink)"}
            fontSize="10.5"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            {cur.banner}
          </text>

          {/* 3 Input Queue Channels */}
          {[0, 1, 2].map((i) => {
            const y = 34 + i * 42;
            return (
              <g key={`in-${i}`}>
                <text
                  x="24"
                  y={y + 18}
                  fill="var(--muted)"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  In {i + 1}
                </text>
                <rect
                  x="62"
                  y={y}
                  width="156"
                  height={mode === "voq" && i === 2 ? 38 : 26}
                  rx="2"
                  fill="var(--paper-2)"
                  stroke="var(--rule-solid)"
                />
                <line
                  x1="218"
                  y1={y + 13}
                  x2="262"
                  y2={y + 13}
                  stroke="var(--ink)"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}

          {/* 3x3 Crossbar Fabric */}
          <rect
            x="262"
            y="26"
            width="180"
            height="130"
            rx="3"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="1.1"
          />
          <text
            x="352"
            y="170"
            textAnchor="middle"
            fill="var(--soft)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            3×3 CROSSBAR SWITCHING FABRIC
          </text>
          {[47, 89, 131].map((ry) => (
            <line
              key={`h-${ry}`}
              x1="274"
              y1={ry}
              x2="430"
              y2={ry}
              stroke="var(--rule-solid)"
              strokeWidth="1.2"
            />
          ))}
          {[302, 352, 402].map((cx) => (
            <line
              key={`v-${cx}`}
              x1={cx}
              y1="36"
              x2={cx}
              y2="146"
              stroke="var(--rule-solid)"
              strokeWidth="1.2"
            />
          ))}

          {/* Active Crossbar Paths */}
          {step >= 1 && (
            <g className="m-badge-enter">
              <path
                d="M 218 47 L 480 47"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                className="m-flow-dash"
              />
              <path
                d="M 218 89 L 480 89"
                fill="none"
                stroke="var(--link)"
                strokeWidth="2"
                className="m-flow-dash"
              />
              {(mode === "voq" || step >= 3) && (
                <path
                  d="M 218 131 L 480 131"
                  fill="none"
                  stroke="var(--series-1)"
                  strokeWidth="2"
                  className="m-flow-dash"
                />
              )}
            </g>
          )}

          {/* 3 Output Ports */}
          {[0, 1, 2].map((i) => {
            const y = 34 + i * 42;
            const dest = (i + 1) as 1 | 2 | 3;
            const isIdle3 = i === 2 && cur.out3Idle;
            return (
              <g key={`out-${i}`}>
                <line
                  x1="442"
                  y1={y + 13}
                  x2="486"
                  y2={y + 13}
                  stroke={DEST_COLOR[dest]}
                  strokeWidth="1.3"
                />
                <rect
                  x="486"
                  y={y}
                  width="156"
                  height="26"
                  rx="2"
                  fill={isIdle3 ? "var(--accent-tint)" : "var(--paper-2)"}
                  stroke={isIdle3 ? "var(--accent)" : DEST_COLOR[dest]}
                  strokeDasharray={isIdle3 ? "4,3" : undefined}
                />
                <text
                  x="650"
                  y={y + 17}
                  fill={DEST_COLOR[dest]}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  Out {i + 1}
                </text>
                {isIdle3 && (
                  <text
                    x="564"
                    y={y + 17}
                    textAnchor="middle"
                    fill="var(--accent)"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                  >
                    IDLE (STARVED!)
                  </text>
                )}
              </g>
            );
          })}

          {/* Animated Packet Tokens (Transform-Only) */}
          {cur.pkts.map((p) => (
            <g
              key={p.id}
              className="m-token"
              style={{ transform: `translate3d(${p.x}px, ${p.y}px, 0)` }}
            >
              {p.blocked && (
                <rect
                  x="-3"
                  y="-3"
                  width="50"
                  height="28"
                  rx="3"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                  className="m-ring-pulse"
                />
              )}
              <rect
                x="0"
                y="0"
                width="44"
                height="22"
                rx="3"
                fill={DEST_BG[p.dest]}
                stroke={DEST_COLOR[p.dest]}
                strokeWidth={p.blocked ? 1.8 : 1.3}
              />
              <text
                x="22"
                y="14.5"
                textAnchor="middle"
                fill={DEST_COLOR[p.dest]}
                fontSize="10"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {p.id.toUpperCase()}
                {p.label}
              </text>
            </g>
          ))}

          {/* HOL Blocked Callout Badge */}
          {mode === "fifo" && step === 1 && (
            <g style={{ transform: "translate3d(68px, 152px, 0)" }}>
              <g className="m-badge-enter">
                <rect
                  x="0"
                  y="0"
                  width="176"
                  height="20"
                  rx="2"
                  fill="var(--accent-tint)"
                  stroke="var(--accent)"
                />
                <text
                  x="88"
                  y="13.5"
                  textAnchor="middle"
                  fill="var(--accent)"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  HOL BLOCKED: P4 WAITS ON P3
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{Math.min(step, steps.length - 1) + 1}/{steps.length}]</strong> {cur.telemetry}
      </div>
    </div>
  );
}
