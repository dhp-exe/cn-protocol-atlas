import { useId, useState } from "react";
import { useMotionTimeline } from "../../hooks/useMotionTimeline";
import { MotionControls } from "../MotionControls";

type DhcpNatMode = "dora" | "nat";

interface DoraBeat {
  stepName: string;
  dir: "c2s" | "s2c";
  pktPos: number;
  pktLabel: string;
  pktSub: string;
  broadcast: boolean;
  clientFields: { ip: string; mask: string; router: string; dns: string };
  telemetry: string;
}

const DORA_BEATS: DoraBeat[] = [
  {
    stepName: "1. DISCOVER (Broadcast)",
    dir: "c2s",
    pktPos: 0.72,
    pktLabel: "DHCPDISCOVER",
    pktSub: "0.0.0.0:68 → 255.255.255.255:67",
    broadcast: true,
    clientFields: { ip: "0.0.0.0", mask: "—", router: "—", dns: "—" },
    telemetry: "Arriving host broadcasts DHCPDISCOVER on UDP 68→67 to 255.255.255.255 (yiaddr=0.0.0.0).",
  },
  {
    stepName: "2. OFFER (Broadcast)",
    dir: "s2c",
    pktPos: 0.72,
    pktLabel: "DHCPOFFER",
    pktSub: "yiaddr=223.1.2.4 · lease 3600s",
    broadcast: true,
    clientFields: { ip: "offered: .4", mask: "/24", router: "—", dns: "—" },
    telemetry: "DHCP server (223.1.2.5:67) broadcasts DHCPOFFER proposing IP 223.1.2.4 and 3600s lease.",
  },
  {
    stepName: "3. REQUEST (Broadcast)",
    dir: "c2s",
    pktPos: 0.72,
    pktLabel: "DHCPREQUEST",
    pktSub: "requests 223.1.2.4 (trans ID)",
    broadcast: true,
    clientFields: { ip: "pending .4", mask: "/24", router: "223.1.2.1", dns: "—" },
    telemetry: "Client broadcasts DHCPREQUEST accepting 223.1.2.4 so other DHCP servers withdraw their offers.",
  },
  {
    stepName: "4. ACK (4 Config Items Assigned)",
    dir: "s2c",
    pktPos: 0.92,
    pktLabel: "DHCPACK ✓",
    pktSub: "IP + Mask + Router + DNS",
    broadcast: true,
    clientFields: { ip: "223.1.2.4", mask: "255.255.255.0", router: "223.1.2.1", dns: "223.1.2.5" },
    telemetry: "DHCPACK commits the 4 items: (1) Client IP, (2) Subnet Mask, (3) First-hop Router IP, (4) Local DNS IP.",
  },
];

interface NatBeat {
  stepName: string;
  pktX: number;
  pktY: number;
  srcText: string;
  dstText: string;
  tableInserted: boolean;
  tableHighlight: boolean;
  isRewrite: boolean;
  telemetry: string;
}

const NAT_BEATS: NatBeat[] = [
  {
    stepName: "1. LAN OUTBOUND PACKET",
    pktX: 207,
    pktY: 42,
    srcText: "Src: 10.0.0.1:3345",
    dstText: "Dst: 128.119.40.186:80",
    tableInserted: false,
    tableHighlight: false,
    isRewrite: false,
    telemetry: "LAN host 10.0.0.1:3345 sends datagram toward Web Server 128.119.40.186:80.",
  },
  {
    stepName: "2. NAT REWRITES SRC & RECORDS TABLE",
    pktX: 389,
    pktY: 66,
    srcText: "Src: 138.76.29.7:5001",
    dstText: "Dst: 128.119.40.186:80",
    tableInserted: true,
    tableHighlight: true,
    isRewrite: true,
    telemetry: "NAT allocates WAN port 5001, inserts (138.76.29.7, 5001) ↔ (10.0.0.1, 3345), and rewrites Src IP & Port + checksums.",
  },
  {
    stepName: "3. WAN SERVER RECEIVES & REPLIES",
    pktX: 562,
    pktY: 88,
    srcText: "Src: 128.119.40.186:80",
    dstText: "Dst: 138.76.29.7:5001",
    tableInserted: true,
    tableHighlight: false,
    isRewrite: false,
    telemetry: "Web server sees only public IP 138.76.29.7:5001 and sends reply datagram back to port 5001.",
  },
  {
    stepName: "4. NAT TABLE LOOKUP → RESTORES LAN DST",
    pktX: 207,
    pktY: 112,
    srcText: "Src: 128.119.40.186:80",
    dstText: "Dst: 10.0.0.1:3345 ✓",
    tableInserted: true,
    tableHighlight: true,
    isRewrite: true,
    telemetry: "NAT matches port 5001 in translation table, rewrites Dst → 10.0.0.1:3345, and forwards inside LAN.",
  },
];

export function DhcpNatMotion() {
  const uid = useId();
  const [mode, setMode] = useState<DhcpNatMode>("nat");
  const beats = mode === "dora" ? DORA_BEATS : NAT_BEATS;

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

  return (
    <div className="figure-band ed-block" ref={containerRef}>
      <div className="motion-bar">
        <span className="fig-title">
          Motion 4.3 — DHCP DORA Broadcasts &amp; NAT Header Rewriting
        </span>
        <div className="fig-controls">
          <select
            aria-label="DHCP or NAT flow"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as DhcpNatMode);
              reset();
            }}
          >
            <option value="nat">NAT Translation (LAN ↔ Table ↔ WAN)</option>
            <option value="dora">DHCP DORA (UDP 68 ↔ 67 Broadcast)</option>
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
        {mode === "dora" ? (
          (() => {
            const b = DORA_BEATS[idx];
            const px = b.dir === "c2s" ? 184 + b.pktPos * 332 : 516 - b.pktPos * 332;
            const srcRingX = b.dir === "c2s" ? 96 : 604;
            return (
              <svg
                viewBox="0 0 700 180"
                style={{ minWidth: "600px" }}
                role="img"
                aria-labelledby={`${uid}-t ${uid}-d`}
              >
                <title id={`${uid}-t`}>DHCP DORA Broadcast Animation</title>
                <desc id={`${uid}-d`}>Animated 4-step DHCP Discover, Offer, Request, Ack sequence.</desc>
                <rect width="100%" height="100%" fill="var(--paper)" />

                <text x="20" y="18" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">
                  {b.stepName}
                </text>

                {/* Broadcast expanding rings */}
                {b.broadcast && (
                  <g style={{ transform: `translate3d(${srcRingX}px, 84px, 0)` }}>
                    <circle r="36" fill="none" stroke="var(--link)" strokeWidth="1.2" className="m-ring-pulse" />
                  </g>
                )}

                {/* Client Node + Live 4-Item Config Card */}
                <rect x="24" y="34" width="154" height="128" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
                <text x="101" y="54" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">
                  Arriving Host (:68)
                </text>
                <text x="34" y="76" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  IP:     <tspan fill="var(--accent)" fontWeight="700">{b.clientFields.ip}</tspan>
                </text>
                <text x="34" y="96" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  Mask:   <tspan fill="var(--ink)">{b.clientFields.mask}</tspan>
                </text>
                <text x="34" y="116" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  Router: <tspan fill="var(--ink)">{b.clientFields.router}</tspan>
                </text>
                <text x="34" y="136" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  DNS:    <tspan fill="var(--ink)">{b.clientFields.dns}</tspan>
                </text>

                {/* Server Node */}
                <rect x="522" y="34" width="154" height="128" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
                <text x="599" y="54" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">
                  DHCP Server (:67)
                </text>
                <text x="599" y="74" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)">
                  223.1.2.5
                </text>
                <text x="599" y="102" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  Pool: 223.1.2.0/24
                </text>
                <text x="599" y="120" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  GW: 223.1.2.1
                </text>

                {/* Broadcast Bus Line */}
                <line x1="178" y1="92" x2="522" y2="92" stroke="var(--rule-solid)" strokeWidth="1.5" strokeDasharray="5,4" />

                {/* Moving Packet */}
                <g className="m-token" style={{ transform: `translate3d(${px}px, 68px, 0)` }}>
                  <rect
                    x="-92"
                    y="0"
                    width="184"
                    height="40"
                    rx="3"
                    fill={idx === 3 ? "var(--accent-tint)" : "var(--paper)"}
                    stroke={idx === 3 ? "var(--accent)" : "var(--link)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="16"
                    textAnchor="middle"
                    fill={idx === 3 ? "var(--accent)" : "var(--link)"}
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                  >
                    {b.pktLabel}
                  </text>
                  <text x="0" y="31" textAnchor="middle" fill="var(--muted)" fontSize="8.8" fontFamily="var(--font-mono)">
                    {b.pktSub}
                  </text>
                </g>
              </svg>
            );
          })()
        ) : (
          (() => {
            const b = NAT_BEATS[idx];
            return (
              <svg
                viewBox="0 0 760 190"
                style={{ minWidth: "620px" }}
                role="img"
                aria-labelledby={`${uid}-t ${uid}-d`}
              >
                <title id={`${uid}-t`}>NAT Translation Motion Diagram</title>
                <desc id={`${uid}-d`}>Animated NAT gateway rewriting private LAN tuples to public WAN tuples via translation table.</desc>
                <rect width="100%" height="100%" fill="var(--paper)" />

                <text x="16" y="18" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">
                  {b.stepName}
                </text>

                {/* LAN Host */}
                <rect x="16" y="38" width="102" height="122" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
                <text x="67" y="64" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">
                  LAN Host
                </text>
                <text x="67" y="82" textAnchor="middle" fill="var(--link)" fontSize="9.2" fontFamily="var(--font-mono)">
                  10.0.0.1:3345
                </text>
                <text x="67" y="102" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">
                  Private 10/8
                </text>

                {/* NAT Router + Translation Table */}
                <rect x="296" y="28" width="186" height="148" rx="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
                <text x="389" y="46" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">
                  NAT Gateway
                </text>
                <text x="389" y="61" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                  WAN: 138.76.29.7
                </text>
                <rect
                  x="304"
                  y="114"
                  width="170"
                  height="54"
                  rx="2"
                  fill={b.tableHighlight ? "var(--accent-tint)" : "var(--paper-2)"}
                  stroke={b.tableHighlight ? "var(--accent)" : "var(--rule-solid)"}
                />
                <text x="389" y="128" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="700">
                  NAT TRANSLATION TABLE
                </text>
                <text x="389" y="144" textAnchor="middle" fill="var(--ink)" fontSize="8.8" fontFamily="var(--font-mono)">
                  {b.tableInserted ? "WAN :5001 ↔ 10.0.0.1:3345" : "(empty)"}
                </text>
                {b.tableInserted && (
                  <text x="389" y="158" textAnchor="middle" fill="var(--series-1)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="700">
                    {b.tableHighlight ? "● ACTIVE REWRITE" : "● CACHED ENTRY"}
                  </text>
                )}

                {/* Web Server */}
                <rect x="642" y="38" width="102" height="122" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
                <text x="693" y="64" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">
                  Web Server
                </text>
                <text x="693" y="82" textAnchor="middle" fill="var(--series-1)" fontSize="9.2" fontFamily="var(--font-mono)">
                  128.119.40.186
                </text>
                <text x="693" y="98" textAnchor="middle" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)">
                  Port :80
                </text>

                {/* Link Lines */}
                <line x1="118" y1="74" x2="296" y2="74" stroke="var(--rule-solid)" strokeWidth="1.4" />
                <line x1="482" y1="74" x2="642" y2="74" stroke="var(--rule-solid)" strokeWidth="1.4" />
                <line x1="642" y1="126" x2="482" y2="126" stroke="var(--rule-solid)" strokeWidth="1.4" strokeDasharray="4,3" />
                <line x1="296" y1="126" x2="118" y2="126" stroke="var(--rule-solid)" strokeWidth="1.4" strokeDasharray="4,3" />

                {/* Packet Header Token */}
                <g className="m-token" style={{ transform: `translate3d(${b.pktX}px, ${b.pktY}px, 0)` }}>
                  <rect
                    x="-76"
                    y="0"
                    width="152"
                    height="38"
                    rx="3"
                    fill={b.isRewrite ? "var(--accent-tint)" : "var(--paper)"}
                    stroke={b.isRewrite ? "var(--accent)" : "var(--link)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="15"
                    textAnchor="middle"
                    fill={b.isRewrite ? "var(--accent)" : "var(--ink)"}
                    fontSize="9"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                  >
                    {b.srcText}
                  </text>
                  <text
                    x="0"
                    y="29"
                    textAnchor="middle"
                    fill={b.isRewrite ? "var(--accent)" : "var(--muted)"}
                    fontSize="9"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                  >
                    {b.dstText}
                  </text>
                </g>
              </svg>
            );
          })()
        )}
      </div>

      <div className="fig-telemetry">
        <strong>[{idx + 1}/{beats.length}]</strong> {beats[idx].telemetry}
      </div>
    </div>
  );
}
