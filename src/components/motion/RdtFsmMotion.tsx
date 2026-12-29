import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

type RdtScenario = "normal" | "corrupt" | "loss" | "premature";

type FsmNode = 0 | 1 | 2 | 3; // 0=WaitCall0, 1=WaitAck0, 2=WaitCall1, 3=WaitAck1

interface RdtBeat {
  fsm: FsmNode;
  arc: string;
  timerPct: number;
  pktDir: "s2r" | "r2s" | "none";
  pktProgress: number; // 0..1
  pktLabel: string;
  pktState: "ok" | "corrupt" | "lost" | "dup";
  rxExpect: 0 | 1;
  telemetry: string;
}

const SCENARIOS: Record<RdtScenario, RdtBeat[]> = {
  normal: [
    {
      fsm: 0,
      arc: "idle",
      timerPct: 0,
      pktDir: "none",
      pktProgress: 0,
      pktLabel: "",
      pktState: "ok",
      rxExpect: 0,
      telemetry: "Sender in Wait-for-call-0; Receiver expects seq=0.",
    },
    {
      fsm: 1,
      arc: "0->1",
      timerPct: 0.35,
      pktDir: "s2r",
      pktProgress: 0.65,
      pktLabel: "pkt0 (seq=0)",
      pktState: "ok",
      rxExpect: 0,
      telemetry: "rdt_send() sends pkt0, starts countdown timer, enters Wait-for-ACK-0.",
    },
    {
      fsm: 2,
      arc: "1->2",
      timerPct: 0,
      pktDir: "r2s",
      pktProgress: 0.85,
      pktLabel: "ACK0",
      pktState: "ok",
      rxExpect: 1,
      telemetry: "Receiver verifies checksum, delivers data, flips expected seq→1, returns ACK0; Sender stops timer & moves to Wait-for-call-1.",
    },
    {
      fsm: 3,
      arc: "2->3",
      timerPct: 0.4,
      pktDir: "s2r",
      pktProgress: 0.7,
      pktLabel: "pkt1 (seq=1)",
      pktState: "ok",
      rxExpect: 1,
      telemetry: "Next message sent as pkt1; Sender waits for ACK1.",
    },
  ],
  corrupt: [
    {
      fsm: 1,
      arc: "0->1",
      timerPct: 0.3,
      pktDir: "s2r",
      pktProgress: 0.55,
      pktLabel: "pkt1 (BIT FLIP!)",
      pktState: "corrupt",
      rxExpect: 1,
      telemetry: "rdt2.2 (NAK-free): pkt1 suffers bit corruption in transit; checksum fails at receiver.",
    },
    {
      fsm: 1,
      arc: "1->1",
      timerPct: 0.6,
      pktDir: "r2s",
      pktProgress: 0.75,
      pktLabel: "Dup ACK0",
      pktState: "dup",
      rxExpect: 1,
      telemetry: "Receiver discards corrupt pkt1 and resends ACK of last valid packet (ACK0) instead of a NAK.",
    },
    {
      fsm: 1,
      arc: "1->1",
      timerPct: 0.25,
      pktDir: "s2r",
      pktProgress: 0.65,
      pktLabel: "RESEND pkt1",
      pktState: "ok",
      rxExpect: 1,
      telemetry: "Wait-for-ACK-1 sees duplicate ACK0 → retransmits pkt1 immediately (before timeout).",
    },
    {
      fsm: 0,
      arc: "3->0",
      timerPct: 0,
      pktDir: "r2s",
      pktProgress: 0.9,
      pktLabel: "ACK1 ✓",
      pktState: "ok",
      rxExpect: 0,
      telemetry: "Clean pkt1 arrives → Receiver delivers & sends ACK1; Sender stops timer and advances to seq=0.",
    },
  ],
  loss: [
    {
      fsm: 1,
      arc: "0->1",
      timerPct: 0.45,
      pktDir: "s2r",
      pktProgress: 0.48,
      pktLabel: "pkt0 (LOST)",
      pktState: "lost",
      rxExpect: 0,
      telemetry: "rdt3.0 Alternating-Bit: pkt0 is dropped in the unreliable channel.",
    },
    {
      fsm: 1,
      arc: "timeout",
      timerPct: 1,
      pktDir: "none",
      pktProgress: 0,
      pktLabel: "TIMEOUT!",
      pktState: "lost",
      rxExpect: 0,
      telemetry: "Countdown timer expires in Wait-for-ACK-0! Sender triggers timeout transition.",
    },
    {
      fsm: 1,
      arc: "1->1",
      timerPct: 0.25,
      pktDir: "s2r",
      pktProgress: 0.72,
      pktLabel: "RESEND pkt0",
      pktState: "ok",
      rxExpect: 0,
      telemetry: "Sender retransmits pkt0 and restarts the countdown timer.",
    },
    {
      fsm: 2,
      arc: "1->2",
      timerPct: 0,
      pktDir: "r2s",
      pktProgress: 0.9,
      pktLabel: "ACK0 ✓",
      pktState: "ok",
      rxExpect: 1,
      telemetry: "pkt0 arrives intact → ACK0 returns; Sender stops timer and moves to Wait-for-call-1.",
    },
  ],
  premature: [
    {
      fsm: 1,
      arc: "0->1",
      timerPct: 0.95,
      pktDir: "s2r",
      pktProgress: 0.88,
      pktLabel: "pkt0 (delayed)",
      pktState: "ok",
      rxExpect: 0,
      telemetry: "pkt0 experiences heavy queuing delay; timer is about to expire prematurely.",
    },
    {
      fsm: 1,
      arc: "timeout",
      timerPct: 0.2,
      pktDir: "s2r",
      pktProgress: 0.4,
      pktLabel: "DUP pkt0",
      pktState: "dup",
      rxExpect: 1,
      telemetry: "Premature timeout fires → Sender resends duplicate pkt0 just as original ACK0 is in flight.",
    },
    {
      fsm: 2,
      arc: "1->2",
      timerPct: 0,
      pktDir: "r2s",
      pktProgress: 0.88,
      pktLabel: "1st ACK0",
      pktState: "ok",
      rxExpect: 1,
      telemetry: "1st ACK0 reaches Sender → Sender enters Wait-for-call-1. Receiver detects dup pkt0 (seq=0 ≠ expected 1) and discards it!",
    },
    {
      fsm: 3,
      arc: "2->3",
      timerPct: 0.35,
      pktDir: "r2s",
      pktProgress: 0.65,
      pktLabel: "2nd ACK0 (ignored)",
      pktState: "dup",
      rxExpect: 1,
      telemetry: "Receiver's 2nd ACK0 arrives while Sender is already waiting for ACK1 → Sender simply ignores stale ACK0!",
    },
  ],
};

const FSM_NODES: { id: FsmNode; x: number; y: number; title: string; sub: string }[] = [
  { id: 0, x: 26, y: 28, title: "Wait call 0", sub: "from above" },
  { id: 1, x: 218, y: 28, title: "Wait ACK 0", sub: "timer running" },
  { id: 2, x: 218, y: 118, title: "Wait call 1", sub: "from above" },
  { id: 3, x: 26, y: 118, title: "Wait ACK 1", sub: "timer running" },
];

export function RdtFsmMotion() {
  const uid = useId();
  const [scenario, setScenario] = useState<RdtScenario>("loss");
  const beats = SCENARIOS[scenario];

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
  } = useMotionTimeline({ totalSteps: beats.length, intervalMs: 1800 });

  const cur = beats[Math.min(step, beats.length - 1)];
  const activeNode = FSM_NODES[cur.fsm];

  const pktX =
    cur.pktDir === "s2r"
      ? 500 + cur.pktProgress * 92
      : cur.pktDir === "r2s"
      ? 592 - cur.pktProgress * 92
      : 500;
  const pktY = cur.pktDir === "s2r" ? 56 : 114;
  const pktColor =
    cur.pktState === "corrupt" || cur.pktState === "lost"
      ? "var(--accent)"
      : cur.pktState === "dup"
      ? "var(--series-3)"
      : "var(--series-1)";

  const timerRadius = 11;
  const timerCirc = 2 * Math.PI * timerRadius;

  return (
    <div className="figure-band ed-block" ref={containerRef}>
      <div className="motion-bar">
        <span className="fig-title">
          Motion 3.1 — RDT 2.2 / 3.0 Sender FSM &amp; Channel Recovery
        </span>
        <div className="fig-controls">
          <select
            aria-label="RDT scenario"
            value={scenario}
            onChange={(e) => {
              setScenario(e.target.value as RdtScenario);
              reset();
            }}
          >
            <option value="normal">Normal Alternating-Bit (rdt3.0)</option>
            <option value="corrupt">Corrupt Packet → Dup ACK (rdt2.2)</option>
            <option value="loss">Lost Packet → Timeout Resend (rdt3.0)</option>
            <option value="premature">Premature Timeout (Dup Ignored)</option>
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
          viewBox="0 0 720 184"
          style={{ minWidth: "620px" }}
          role="img"
          aria-labelledby={`${uid}-t ${uid}-d`}
        >
          <title id={`${uid}-t`}>RDT FSM and Channel Motion Graphic</title>
          <desc id={`${uid}-d`}>
            Animated 4-state RDT sender finite state machine synchronized with packet flight, corruption, loss, and timeout recovery.
          </desc>
          <rect width="100%" height="100%" fill="var(--paper)" />

          {/* Left Pane: 4-State Sender FSM */}
          <text x="26" y="16" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
            SENDER FSM (rdt2.2 / rdt3.0)
          </text>

          {/* Transition Arcs */}
          <path
            d="M 142 50 L 214 50"
            fill="none"
            stroke={cur.arc === "0->1" ? "var(--accent)" : "var(--rule-solid)"}
            strokeWidth={cur.arc === "0->1" ? 1.8 : 1.2}
            pathLength={1}
            className="m-draw-path"
            markerEnd={cur.arc === "0->1" ? "url(#arr-a)" : "url(#arr-m)"}
          />
          <path
            d="M 278 74 L 278 114"
            fill="none"
            stroke={cur.arc === "1->2" ? "var(--series-1)" : "var(--rule-solid)"}
            strokeWidth={cur.arc === "1->2" ? 1.8 : 1.2}
            pathLength={1}
            className="m-draw-path"
            markerEnd={cur.arc === "1->2" ? "url(#arr-s1)" : "url(#arr-m)"}
          />
          <path
            d="M 218 140 L 146 140"
            fill="none"
            stroke={cur.arc === "2->3" ? "var(--accent)" : "var(--rule-solid)"}
            strokeWidth={cur.arc === "2->3" ? 1.8 : 1.2}
            pathLength={1}
            className="m-draw-path"
            markerEnd={cur.arc === "2->3" ? "url(#arr-a)" : "url(#arr-m)"}
          />
          <path
            d="M 86 118 L 86 78"
            fill="none"
            stroke={cur.arc === "3->0" ? "var(--series-1)" : "var(--rule-solid)"}
            strokeWidth={cur.arc === "3->0" ? 1.8 : 1.2}
            pathLength={1}
            className="m-draw-path"
            markerEnd={cur.arc === "3->0" ? "url(#arr-s1)" : "url(#arr-m)"}
          />

          {/* Self-loop on Wait ACK 0 */}
          <path
            d="M 336 42 C 362 32, 362 68, 336 60"
            fill="none"
            stroke={cur.arc === "timeout" || cur.arc === "1->1" ? "var(--accent)" : "var(--rule-solid)"}
            strokeWidth={cur.arc === "timeout" || cur.arc === "1->1" ? 1.8 : 1.1}
            markerEnd="url(#arr-a)"
          />

          {/* FSM State Boxes */}
          {FSM_NODES.map((n) => {
            const active = n.id === cur.fsm;
            return (
              <g key={n.id}>
                <rect
                  x={n.x}
                  y={n.y}
                  width="116"
                  height="46"
                  rx="22"
                  fill={active ? "var(--accent-tint)" : "var(--paper-2)"}
                  stroke={active ? "var(--accent)" : "var(--ink)"}
                  strokeWidth={active ? 1.7 : 1}
                />
                <text
                  x={n.x + 58}
                  y={n.y + 20}
                  textAnchor="middle"
                  fill={active ? "var(--accent)" : "var(--ink)"}
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {n.title}
                </text>
                <text
                  x={n.x + 58}
                  y={n.y + 34}
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                >
                  {n.sub}
                </text>
              </g>
            );
          })}

          {/* Smooth Sliding Active State Token */}
          <circle
            className="m-token"
            cx="0"
            cy="0"
            r="5.5"
            fill="var(--accent)"
            style={{
              transform: `translate3d(${activeNode.x + 12}px, ${activeNode.y + 12}px, 0)`,
            }}
          />

          {/* Countdown Timer Ring */}
          <g transform="translate(178, 95)">
            <circle
              cx="0"
              cy="0"
              r={timerRadius}
              fill="none"
              stroke="var(--rule-solid)"
              strokeWidth="3"
            />
            <circle
              cx="0"
              cy="0"
              r={timerRadius}
              fill="none"
              stroke={cur.timerPct >= 0.9 ? "var(--accent)" : "var(--link)"}
              strokeWidth="3"
              strokeDasharray={timerCirc}
              strokeDashoffset={timerCirc * (1 - cur.timerPct)}
              transform="rotate(-90)"
              style={{ transition: "stroke-dashoffset 450ms var(--ease-editorial)" }}
            />
            <text
              x="0"
              y="22"
              textAnchor="middle"
              fill="var(--soft)"
              fontSize="8.5"
              fontFamily="var(--font-mono)"
            >
              TIMER
            </text>
          </g>

          {/* Divider */}
          <line x1="372" y1="14" x2="372" y2="170" stroke="var(--rule)" strokeWidth="1" />

          {/* Right Pane: Sender <-> Receiver Channel */}
          <text x="386" y="16" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
            UNRELIABLE CHANNEL
          </text>
          <rect x="386" y="34" width="60" height="118" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="416" y="96" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontWeight="700">
            Sender
          </text>

          <rect x="646" y="34" width="64" height="118" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="678" y="88" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontWeight="700">
            Receiver
          </text>
          <text x="678" y="106" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">
            exp={cur.rxExpect}
          </text>

          {/* Channel Lanes */}
          <line x1="446" y1="68" x2="642" y2="68" stroke="var(--rule-solid)" strokeDasharray="4,3" markerEnd="url(#arr-m)" />
          <line x1="646" y1="126" x2="450" y2="126" stroke="var(--rule-solid)" strokeDasharray="4,3" markerEnd="url(#arr-m)" />

          {/* Animated In-Flight Packet Pill */}
          {cur.pktDir !== "none" && (
            <g
              className="m-token"
              style={{
                transform: `translate3d(${pktX}px, ${pktY}px, 0)`,
                opacity: cur.pktState === "lost" ? 0.55 : 1,
              }}
            >
              <rect
                x="-46"
                y="0"
                width="96"
                height="24"
                rx="3"
                fill={cur.pktState === "lost" || cur.pktState === "corrupt" ? "var(--accent-tint)" : "var(--paper)"}
                stroke={pktColor}
                strokeWidth="1.4"
                strokeDasharray={cur.pktState === "lost" ? "3,2" : undefined}
              />
              <text
                x="2"
                y="15.5"
                textAnchor="middle"
                fill={pktColor}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {cur.pktLabel}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{Math.min(step, beats.length - 1) + 1}/{stepsLengthSafe(beats)}]</strong> {cur.telemetry}
      </div>
    </div>
  );
}

function stepsLengthSafe(arr: unknown[]) {
  return arr.length;
}
