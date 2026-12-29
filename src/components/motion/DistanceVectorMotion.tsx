import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

type DvMode = "good" | "bad" | "pr";

interface DvBeat {
  cxy: number;
  dy: string;
  dz: string;
  pktDir: "y2z" | "z2y" | "both" | "none";
  pktLabel: string;
  loopWarn: boolean;
  msg: string;
}

const DV_SCENARIOS: Record<DvMode, DvBeat[]> = {
  good: [
    {
      cxy: 1,
      dy: "4",
      dz: "5",
      pktDir: "none",
      pktLabel: "",
      loopWarn: false,
      msg: "Initial steady state (c(x,y)=4). Link cost c(x,y) suddenly drops 4 → 1.",
    },
    {
      cxy: 1,
      dy: "1",
      dz: "5",
      pktDir: "y2z",
      pktLabel: "DV: Dy(x)=1",
      loopWarn: false,
      msg: "t=0: y detects c(x,y)=1, updates Dy(x)=1, and sends its updated vector to z.",
    },
    {
      cxy: 1,
      dy: "1",
      dz: "2",
      pktDir: "z2y",
      pktLabel: "DV: Dz(x)=2",
      loopWarn: false,
      msg: "t=1: z computes Dz(x)=min(50, 1+1)=2. Good news propagates in just 2 rounds!",
    },
  ],
  bad: [
    {
      cxy: 60,
      dy: "4",
      dz: "5",
      pktDir: "none",
      pktLabel: "",
      loopWarn: false,
      msg: "Link cost jumps 4 → 60. Node z still holds stale Dz(x)=5 (previously via y).",
    },
    {
      cxy: 60,
      dy: "6 (via z)",
      dz: "5",
      pktDir: "y2z",
      pktLabel: "Dy(x)=1+5=6",
      loopWarn: true,
      msg: "t=0: y sees c(y,z)+Dz(x)=1+5=6 < 60, so y routes to x THROUGH z → 2-node loop!",
    },
    {
      cxy: 60,
      dy: "6 (via z)",
      dz: "7 (via y)",
      pktDir: "z2y",
      pktLabel: "Dz(x)=1+6=7",
      loopWarn: true,
      msg: "t=1: z hears Dy(x)=6 and updates Dz(x)=1+6=7 through y. Ping-pong begins!",
    },
    {
      cxy: 60,
      dy: "8 → … → 51",
      dz: "7 → … → 50",
      pktDir: "both",
      pktLabel: "6 → 7 → 8 → … → 50",
      loopWarn: true,
      msg: "Count-to-infinity: y and z increment by +1 every round until Dz(x) finally reaches direct cost c(x,z)=50!",
    },
  ],
  pr: [
    {
      cxy: 60,
      dy: "4",
      dz: "∞ (to y)",
      pktDir: "z2y",
      pktLabel: "Poison: Dz(x)=∞",
      loopWarn: false,
      msg: "Poisoned Reverse: Because z routes to x via y, z lies to y by advertising Dz(x) = ∞.",
    },
    {
      cxy: 60,
      dy: "60 (direct)",
      dz: "5",
      pktDir: "y2z",
      pktLabel: "Dy(x)=60",
      loopWarn: false,
      msg: "t=0: c(x,y) jumps to 60. Since y sees Dz(x)=∞, y refuses to loop through z and sets Dy(x)=60.",
    },
    {
      cxy: 60,
      dy: "51 (via z)",
      dz: "50 (direct)",
      pktDir: "z2y",
      pktLabel: "Dz(x)=50",
      loopWarn: false,
      msg: "t=1: z switches to direct link c(x,z)=50, informs y, and y converges cleanly to Dy(x)=51. (Still fails on ≥3-node loops!)",
    },
  ],
};

export function DistanceVectorMotion() {
  const uid = useId();
  const [mode, setMode] = useState<DvMode>("bad");
  const beats = DV_SCENARIOS[mode];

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
  } = useMotionTimeline({ totalSteps: beats.length, intervalMs: 1850 });

  const idx = Math.min(step, beats.length - 1);
  const st = beats[idx];

  const pktX = st.pktDir === "y2z" ? 378 : st.pktDir === "z2y" ? 298 : 340;

  return (
    <div className="figure-band ed-block" ref={containerRef}>
      <div className="motion-bar">
        <span className="fig-title">
          Motion 5.1 — Distance Vector Convergence, Count-to-Infinity &amp; Poisoned Reverse
        </span>
        <div className="fig-controls">
          <select
            aria-label="Distance vector scenario"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as DvMode);
              reset();
            }}
          >
            <option value="bad">Count-to-Infinity (4 → 60)</option>
            <option value="pr">Poisoned Reverse (2-Node Loop Fix)</option>
            <option value="good">Good News Propagates Fast (4 → 1)</option>
          </select>
          <MotionControls
            isPlaying={isPlaying}
            step={idx}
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
          viewBox="0 0 600 162"
          style={{ minWidth: "520px" }}
          role="img"
          aria-labelledby={`${uid}-t ${uid}-d`}
        >
          <title id={`${uid}-t`}>Distance Vector Convergence Motion</title>
          <desc id={`${uid}-d`}>
            Animated 3-node topology x-y-z showing Bellman-Ford distance vector exchanges, routing loops, and poisoned reverse.
          </desc>
          <rect width="100%" height="100%" fill="var(--paper)" />

          {/* Links */}
          <line x1="92" y1="74" x2="268" y2="74" stroke="var(--accent)" strokeWidth="2" />
          <rect x="148" y="64" width="66" height="16" rx="2" fill="var(--paper)" />
          <text
            x="181"
            y="75.5"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            c={st.cxy}
          </text>

          <line
            x1="286"
            y1="74"
            x2="478"
            y2="74"
            stroke={st.loopWarn ? "var(--accent)" : "var(--ink)"}
            strokeWidth={st.loopWarn ? 2.2 : 1.5}
          />
          <rect x="364" y="64" width="40" height="16" rx="2" fill="var(--paper)" />
          <text
            x="384"
            y="75.5"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            c=1
          </text>

          {/* Direct x-z arc */}
          <path
            d="M 80 94 L 80 128 Q 80 136 88 136 L 478 136 Q 486 136 486 128 L 486 94"
            fill="none"
            stroke="var(--muted)"
            strokeWidth="1.2"
            strokeDasharray="5,4"
          />
          <rect x="242" y="128" width="84" height="16" rx="2" fill="var(--paper)" />
          <text
            x="284"
            y="139.5"
            textAnchor="middle"
            fill="var(--soft)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            c(x,z) = 50
          </text>

          {/* Routing loop bounce indicator */}
          {st.loopWarn && (
            <path
              d="M 316 54 C 350 32, 420 32, 454 54"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.6"
              className="m-flow-dash"
            />
          )}

          {/* Animated DV Update Pill */}
          {st.pktDir !== "none" && (
            <g className="m-token" style={{ transform: `translate3d(${pktX}px, 34px, 0)` }}>
              <rect
                x="-58"
                y="0"
                width="124"
                height="22"
                rx="3"
                fill={st.loopWarn ? "var(--accent-tint)" : "var(--paper-2)"}
                stroke={st.loopWarn ? "var(--accent)" : "var(--link)"}
                strokeWidth="1.3"
              />
              <text
                x="4"
                y="14.5"
                textAnchor="middle"
                fill={st.loopWarn ? "var(--accent)" : "var(--link)"}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {st.pktLabel}
              </text>
            </g>
          )}

          {/* Nodes x, y, z */}
          <circle cx="80" cy="74" r="22" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.4" />
          <text x="80" y="78" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">
            x
          </text>

          <circle cx="286" cy="74" r="22" fill="var(--paper)" />
          <circle
            cx="286"
            cy="74"
            r="22"
            fill="var(--accent-tint)"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <text x="286" y="78" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="700">
            y
          </text>

          <circle cx="486" cy="74" r="22" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="1.4" />
          <text x="486" y="78" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">
            z
          </text>

          {/* Live Vector Badges */}
          <text
            x="286"
            y="112"
            textAnchor="middle"
            fill={st.loopWarn ? "var(--accent)" : "var(--ink)"}
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            Dy(x) = {st.dy}
          </text>
          <text
            x="486"
            y="112"
            textAnchor="middle"
            fill={st.loopWarn ? "var(--accent)" : "var(--ink)"}
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            Dz(x) = {st.dz}
          </text>
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{idx + 1}/{beats.length}]</strong> {st.msg}
      </div>
    </div>
  );
}
