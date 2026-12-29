import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

const CONN_DATA = {
  setup: [
    { c: "CLOSED", s: "LISTEN", d: 0 as const, lbl: "", t: "Server passively listens; client creates TCP socket." },
    { c: "SYN_SENT", s: "LISTEN", d: 1 as const, lbl: "SYN=1, Seq=x", t: "1. Client sends SYN=1, Seq=x (consumes 1 seq#)." },
    { c: "SYN_SENT", s: "SYN_RCVD", d: -1 as const, lbl: "SYN=1, Seq=y, ACK=x+1", t: "2. Server allocates state & replies SYNACK (Seq=y, ACKnum=x+1)." },
    { c: "ESTAB", s: "ESTAB", d: 1 as const, lbl: "ACK=y+1 (+data)", t: "3. Client sends ACK=1, ACKnum=y+1 (SYN=0; may carry data)." },
  ],
  close: [
    { c: "ESTAB", s: "ESTAB", d: 0 as const, lbl: "", t: "Active full-duplex connection." },
    { c: "FIN_WAIT_1", s: "ESTAB", d: 1 as const, lbl: "FIN=1, Seq=x", t: "1. Client calls close(): sends FIN=1, Seq=x." },
    { c: "FIN_WAIT_2", s: "CLOSE_WAIT", d: -1 as const, lbl: "ACK=x+1", t: "2. Server ACKs. Server in CLOSE_WAIT can still send; Client in FIN_WAIT_2 can still receive." },
    { c: "FIN_WAIT_2", s: "LAST_ACK", d: -1 as const, lbl: "FIN=1, Seq=y", t: "3. Server closes & sends FIN=1, Seq=y." },
    { c: "TIME_WAIT", s: "CLOSED", d: 1 as const, lbl: "ACK=y+1 (2·MSL)", t: "4. Client ACKs & waits 2×MSL in TIME_WAIT before CLOSED." },
  ],
};

export function TcpHandshakeMotion() {
  const uid = useId();
  const [mode, setMode] = useState<"setup" | "close">("setup");
  const list = CONN_DATA[mode];

  const { containerRef, step, isPlaying, speed, setSpeed, togglePlay, next, prev, reset } =
    useMotionTimeline({ totalSteps: list.length, intervalMs: 1700 });

  const idx = Math.min(step, list.length - 1);
  const st = list[idx];
  const pktX = st.d === 1 ? 430 : st.d === -1 ? 210 : 100;

  return (
    <div className="ed-col ed-block" ref={containerRef}>
      <div className="fig-bar">
        <span className="fig-title">Fig 3.3 — TCP Handshake &amp; Teardown Sequence</span>
        <div className="fig-controls">
          <select
            aria-label="TCP connection sequence"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as "setup" | "close");
              reset();
            }}
          >
            <option value="setup">3-Way Handshake</option>
            <option value="close">4-Way Teardown</option>
          </select>
          <MotionControls
            isPlaying={isPlaying}
            step={idx}
            totalSteps={list.length}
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
        <svg viewBox="0 0 640 116" style={{ minWidth: "520px" }} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>TCP Connection State Sequence</title>
          <desc id={`${uid}-d`}>Client and server TCP state machine transitions.</desc>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <line x1="100" y1="54" x2="100" y2="102" stroke="var(--rule-solid)" strokeDasharray="3,3" />
          <line x1="540" y1="54" x2="540" y2="102" stroke="var(--rule-solid)" strokeDasharray="3,3" />
          <line x1="168" y1="84" x2="472" y2="84" stroke="var(--rule)" strokeWidth="1" />

          {st.d !== 0 && (
            <g className="m-token" style={{ transform: `translate3d(${pktX}px, 68px, 0)` }}>
              <rect
                x="-76"
                y="0"
                width="152"
                height="24"
                rx="3"
                fill={st.d === 1 ? "var(--accent-tint)" : "var(--paper-2)"}
                stroke={st.d === 1 ? "var(--accent)" : "var(--link)"}
                strokeWidth="1.3"
              />
              <text
                x="0"
                y="15.5"
                textAnchor="middle"
                fill={st.d === 1 ? "var(--accent)" : "var(--link)"}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {st.lbl} {st.d === 1 ? "→" : "←"}
              </text>
            </g>
          )}

          {/* Client Box */}
          <rect
            x="32"
            y="12"
            width="136"
            height="40"
            rx="4"
            fill={st.c === "ESTAB" || st.c === "TIME_WAIT" ? "var(--accent-tint)" : "var(--paper)"}
            stroke={st.c === "ESTAB" || st.c === "TIME_WAIT" ? "var(--accent)" : "var(--ink)"}
          />
          <text x="100" y="30" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">
            Client
          </text>
          <text x="100" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
            {st.c}
          </text>

          {/* Server Box */}
          <rect
            x="472"
            y="12"
            width="136"
            height="40"
            rx="4"
            fill={st.s === "ESTAB" || st.s === "CLOSED" ? "var(--accent-tint)" : "var(--paper)"}
            stroke={st.s === "ESTAB" || st.s === "CLOSED" ? "var(--accent)" : "var(--ink)"}
          />
          <text x="540" y="30" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">
            Server
          </text>
          <text x="540" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
            {st.s}
          </text>
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{idx + 1}/{list.length}]</strong> {st.t}
      </div>
    </div>
  );
}

const PIP_DATA = {
  compare: [
    "1. Sender transmits window N=4: pkt0, pkt1, pkt2, pkt3. Packet 2 is lost in transit.",
    "2. pkt0 & pkt1 arrive in-order → both GBN and SR deliver 0, 1 and return ACK0, ACK1.",
    "3. pkt3 arrives out-of-order: GBN discards pkt3 and resends dup ACK1; SR buffers pkt3 and sends individual ACK3.",
    "4. Timeout on pkt2: GBN retransmits pkt2, pkt3, pkt4, pkt5 (entire window); SR retransmits ONLY pkt2.",
    "5. pkt2 arrives: SR delivers buffered 2, 3, 4, 5 in one batch and slides window.",
  ],
  dilemma: [
    "Setup: 2-bit seq space {0,1,2,3} (2^k = 4) with illegal window N = 3 (> 2^(k−1) = 2).",
    "Case A (ACKs succeed): Sender sends 0,1,2 → Receiver buffers/delivers, slides to [3,0,1]; Sender advances to [3,0,1].",
    "Case B (All ACKs lost): Receiver STILL slid to [3,0,1]! Sender times out and retransmits OLD pkt0.",
    "Ambiguity: Receiver at [3,0,1] accepts OLD pkt0 as NEW pkt0! Mandatory bound: N ≤ 2^(k−1) = 2.",
  ],
};

export function PipeliningMotion() {
  const uid = useId();
  const [mode, setMode] = useState<"compare" | "dilemma">("compare");
  const list = PIP_DATA[mode];

  const { containerRef, step, isPlaying, speed, setSpeed, togglePlay, next, prev, reset } =
    useMotionTimeline({ totalSteps: list.length, intervalMs: 1800 });

  const idx = Math.min(step, list.length - 1);

  return (
    <div className="ed-col ed-block" ref={containerRef}>
      <div className="fig-bar">
        <span className="fig-title">Fig 3.2 — GBN vs SR Recovery &amp; Wrap-Around Dilemma</span>
        <div className="fig-controls">
          <select
            aria-label="Pipelining scenario"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as "compare" | "dilemma");
              reset();
            }}
          >
            <option value="compare">Loss Recovery (N=4, pkt 2 lost)</option>
            <option value="dilemma">SR Dilemma (2^k=4, N=3 fails)</option>
          </select>
          <MotionControls
            isPlaying={isPlaying}
            step={idx}
            totalSteps={list.length}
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
        <svg viewBox="0 0 660 118" style={{ minWidth: "540px" }} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>Pipelined RDT Comparison</title>
          <desc id={`${uid}-d`}>Go-Back-N vs Selective Repeat state progression.</desc>
          <rect width="100%" height="100%" fill="var(--paper)" />

          {mode === "compare" ? (
            <>
              <rect x="20" y="12" width="280" height="40" rx="4" fill="var(--paper)" stroke="var(--ink)" />
              <text x="160" y="30" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">
                Go-Back-N
              </text>
              <text x="160" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
                cumulative ACK · 1 timer
              </text>

              <rect x="360" y="12" width="280" height="40" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
              <text x="500" y="30" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">
                Selective Repeat
              </text>
              <text x="500" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
                individual ACK · N timers
              </text>

              <text x="36" y="76" fill="var(--ink)" fontSize="11">
                {idx >= 2 ? "Rx discards pkt3 → resends ACK1" : "Window [0,1,2,3] in flight"}
              </text>
              <text
                x="36"
                y="98"
                fill={idx >= 3 ? "var(--accent)" : "var(--muted)"}
                fontSize="11"
                fontWeight={idx >= 3 ? 700 : 400}
              >
                {idx >= 3 ? "Timeout(2) → resends 2, 3, 4, 5" : "Single timer on oldest unACKed"}
              </text>

              <text x="376" y="76" fill="var(--ink)" fontSize="11">
                {idx >= 2 ? "Rx buffers pkt3 → sends ACK3" : "Window [0,1,2,3] in flight"}
              </text>
              <text
                x="376"
                y="98"
                fill={idx >= 3 ? "var(--series-1)" : "var(--muted)"}
                fontSize="11"
                fontWeight={idx >= 3 ? 700 : 400}
              >
                {idx >= 3 ? "Timeout(2) → resends ONLY pkt2" : "Per-packet logical timers"}
              </text>
            </>
          ) : (
            <>
              {[0, 1, 2, 3].map((v, i) => {
                const active = idx >= 1 && i !== 2;
                return (
                  <g key={v}>
                    <rect
                      x={36 + i * 64}
                      y="20"
                      width="56"
                      height="36"
                      rx="4"
                      fill={active ? "var(--accent-tint)" : "var(--paper-2)"}
                      stroke={active ? "var(--accent)" : "var(--ink)"}
                    />
                    <text
                      x={64 + i * 64}
                      y="43"
                      textAnchor="middle"
                      fill="var(--ink)"
                      fontSize="12"
                      fontFamily="var(--font-mono)"
                      fontWeight="700"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}
              {/* Sliding Window Frame (compositor transform) */}
              <rect
                className="m-token"
                x="32"
                y="16"
                width="192"
                height="44"
                rx="4"
                fill="none"
                stroke="var(--link)"
                strokeWidth="1.6"
                strokeDasharray="4,3"
                style={{
                  transform: `translate3d(${idx >= 1 ? 64 : 0}px, 0, 0)`,
                }}
              />
              <rect x="320" y="16" width="320" height="68" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
              <text x="480" y="42" textAnchor="middle" fill="var(--accent)" fontSize="11.5" fontWeight="700">
                Illegal N = 3 &gt; 2^(2−1) = 2
              </text>
              <text x="480" y="64" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                Old pkt0 collides with New pkt0 in [3,0,1]
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="fig-telemetry">
        <strong>[{idx + 1}/{list.length}]</strong> {list[idx]}
      </div>
    </div>
  );
}
