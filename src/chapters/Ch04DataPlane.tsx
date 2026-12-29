import { useState } from "react";
import { FormulaUnit, Frac } from "../components/FormulaUnit";
import { PacketHeaderSvg } from "../components/PacketHeaderSvg";
import { SlideFigure } from "../components/SlideFigure";
import { DhcpNatMotion } from "../components/motion/DhcpNatMotion";
import { HolBlockingMotion } from "../components/motion/HolBlockingMotion";
import { PacketSchedulingMotion } from "../components/motion/PacketSchedulingMotion";
import { IPV46_HEADER_ROWS, type PacketField } from "../data/packetHeaders";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch04Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

const LPM_TABLE = [
  { p: "11001000 00010111 00010", len: 21, port: 0 },
  { p: "11001000 00010111 00011000", len: 24, port: 1 },
  { p: "11001000 00010111 00011", len: 21, port: 2 },
  { p: "otherwise", len: 0, port: 3 },
];

const LPM_CHOICES = [
  { ip: "11001000 00010111 00010110 10100001", label: "...00010110" },
  { ip: "11001000 00010111 00011000 10101010", label: "...00011000" },
  { ip: "11001000 00010111 00011111 00000001", label: "...00011111" },
  { ip: "11001000 00010111 00100000 00000001", label: "...00100000" },
];

export function Ch04DataPlane({ onZoom }: Ch04Props) {
  const [ipv6Diff, setIpv6Diff] = useState(false);
  const [ipField, setIpField] = useState<PacketField | null>(null);

  const [dgram, setDgram] = useState(4000);
  const [mtu, setMtu] = useState(1500);

  const [lpmIp, setLpmIp] = useState(LPM_CHOICES[0].ip);

  // Fragmentation calculation
  const safeDgram = Math.max(40, dgram || 4000);
  const safeMtu = Math.max(68, mtu || 1500);
  const payloadTotal = safeDgram - 20;
  const maxData = Math.max(8, Math.floor((safeMtu - 20) / 8) * 8);
  const frags: { len: number; data: number; mf: number; off: number }[] = [];
  let rem = payloadTotal;
  let pos = 0;
  while (rem > 0 && frags.length < 32) {
    const d = Math.min(rem, maxData);
    rem -= d;
    frags.push({ len: d + 20, data: d, mf: rem > 0 ? 1 : 0, off: pos / 8 });
    pos += d;
  }
  const shownFrags = frags.slice(0, 5);

  // LPM calculation
  let bestLpm = LPM_TABLE[3];
  const lpmRows = LPM_TABLE.map((r) => {
    const match = r.len === 0 || lpmIp.startsWith(r.p);
    if (r.len > 0 && match && r.len > bestLpm.len) bestLpm = r;
    return { r, match };
  });

  return (
    <section className="ch-band" id="ch04" aria-labelledby="h-ch04">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">04</span>
          <h2 id="h-ch04">Network Layer — Data Plane</h2>
          <span className="layer-depth-pill">L3 · Hardware Forwarding (ns)</span>
        </div>
        <span className="ch-index">Router Internals · HOL Blocking · Scheduling · IPv4/IPv6 · Fragmentation · LPM · DHCP · NAT · OpenFlow</span>
      </div>

      {/* Router Architecture + Switching Fabrics (Full 2-Column Equal) */}
      <div className="ed-grid-2-eq ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Router Architecture (Control vs Data Plane)</h3>
          <SlideFigure diagramId="ch04-router-arch" onZoom={onZoom} maxHeight={360} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li>
              <strong>Forwarding (Data Plane):</strong> Local input→output transfer in <strong>hardware (ns)</strong>. <strong>Routing (Control Plane):</strong> Network-wide path computation in <strong>software (ms)</strong>.
            </li>
            <li>
              <strong>Input Ports &amp; HOL Blocking:</strong> Shadow forwarding table + <strong>TCAM</strong> (1-cycle LPM). <span className="warn-note">HOL blocking occurs at INPUT queues</span>—front packet waiting on busy output blocks trailing packets for idle outputs.
            </li>
          </ul>
        </div>

        <div className="ed-col">
          <h3 className="eyebrow">Switching Fabrics (Memory · Bus · Crossbar)</h3>
          <SlideFigure diagramId="ch04-switching-fabrics" onZoom={onZoom} maxHeight={300} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li>
              <strong>Switching Fabrics (<i>N</i>&times;<i>R</i>):</strong> Memory (2 bus crossings via CPU), Bus (shared contention), Crossbar/Multistage (parallel cell switching).
            </li>
            <li>
              <strong>OpenFlow 1.0:</strong> 12 L2/L3/L4 match fields + Priority + Counters + 4 Actions (Forward, Drop, Modify, To-Controller) unify router/switch/firewall/NAT.
            </li>
          </ul>
        </div>
      </div>

      {/* Subnets & IPv6 Tunneling (Full 2-Column Equal) */}
      <div className="ed-grid-2-eq ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Subnet Counting &amp; CIDR Aggregation</h3>
          <SlideFigure diagramId="ch04-subnets-6" onZoom={onZoom} maxHeight={420} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li>
              <strong>Subnet Counting:</strong> Detach hosts/routers → count isolated islands. Point-to-point router links ARE subnets (3-router triangle + 3 LANs = <strong>6 subnets</strong>).
            </li>
            <li>
              <strong>Route Aggregation + LPM:</strong> New ISP advertising specific <code>/23</code> overrides old ISP&apos;s aggregate <code>/20</code> via Longest Prefix Matching.
            </li>
          </ul>
        </div>

        <div className="ed-col">
          <h3 className="eyebrow">IPv6 Fixed Header &amp; IPv6-in-IPv4 Tunneling</h3>
          <SlideFigure diagramId="ch04-ipv6-tunneling" onZoom={onZoom} maxHeight={420} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li>
              <strong>IPv6 (40B fixed, 128b addr):</strong> <span className="warn-note">Removed checksum, router fragmentation, and header options</span>. Transitions via IPv6-in-IPv4 tunneling across IPv4 cores.
            </li>
          </ul>
        </div>
      </div>

      {/* Motion 4.1: Input-Port HOL Blocking */}
      <HolBlockingMotion />

      {/* Motion 4.2: Packet Scheduling (Priority, RR, WFQ) */}
      <PacketSchedulingMotion />

      {/* Scheduling + DHCP/NAT Summary + WFQ Formula */}
      <div className="ed-grid-2 ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Packet Scheduling, DHCP &amp; NAT Rules</h3>
          <ul className="ed-list">
            <li><strong>FIFO:</strong> Strict arrival order. <strong>Round Robin:</strong> 1 packet per non-empty class cyclically.</li>
            <li>
              <strong>Priority Queuing:</strong> Highest non-empty class, <span className="warn-note">non-preemptive</span> (arrivals <code>1H,2L,3H,4H,5L</code> depart <code>1,3,2,4,5</code>).
            </li>
            <li><strong>DHCP (UDP <code>67/68</code>):</strong> DORA broadcast (<code>255.255.255.255</code>). Assigns 4 items: IP, subnet mask, first-hop router IP, DNS name &amp; IP.</li>
            <li><strong>NAT:</strong> Private blocks <code>10/8</code>, <code>172.16/12</code>, <code>192.168/16</code>. Rewrites <code>(IP, port)</code> via translation table (violates layering/end-to-end).</li>
            <li><strong>Internet Best Effort:</strong> Zero guarantees on bandwidth, loss, order, or timing.</li>
          </ul>
        </div>
        <div className="ed-col">
          <FormulaUnit
            label="Weighted Fair Queuing (WFQ) Share"
            equation={<>Share<sub><i>i</i></sub> = <Frac num={<><i>w</i><sub><i>i</i></sub></>} den={<>&Sigma;<sub><i>j</i></sub> <i>w</i><sub><i>j</i></sub></>} /></>}
            params={[
              { symbol: <>Share<sub>i</sub></>, meaning: "Guaranteed fraction of output link bandwidth" },
              { symbol: <>w<sub>i</sub></>, meaning: <>Assigned weight of traffic class <i>i</i></> },
            ]}
          />
        </div>
      </div>

      {/* Motion 4.3: DHCP DORA & NAT Rewriting */}
      <DhcpNatMotion />

      {/* Router Buffer Sizing Comparison */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Single-Flow Router Buffer (RFC 3439)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 88" style={{ minWidth: "300px" }} role="img" aria-label="Single-Flow Router Buffer Drain">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="28" y1="12" x2="28" y2="70" stroke="var(--ink)" strokeWidth="1" />
              <line x1="28" y1="70" x2="340" y2="70" stroke="var(--ink)" strokeWidth="1" />
              <polyline fill="none" stroke="var(--accent)" strokeWidth="1.6" points="28,68 120,16 120,68 220,16 220,68 320,16" />
              <text x="184" y="83" textAnchor="middle" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)">
                SYNCHRONIZED SAWTOOTH NEEDS FULL RTT·C
              </text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>B</i> = <span className="fn">RTT</span> &middot; <i>C</i></>}
            params={[
              { symbol: "B", meaning: "Minimum output buffer size (bits)" },
              { symbol: "RTT", meaning: "Average Round-Trip Time (seconds)", mono: true },
              { symbol: "C", meaning: "Output link capacity (bits/second)" },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">N-Flow Router Buffer Sizing</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 88" style={{ minWidth: "300px" }} role="img" aria-label="N-Flow Router Buffer Smoothing">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="28" y1="12" x2="28" y2="70" stroke="var(--ink)" strokeWidth="1" />
              <line x1="28" y1="70" x2="340" y2="70" stroke="var(--ink)" strokeWidth="1" />
              <polyline fill="none" stroke="var(--series-1)" strokeWidth="1.8" points="28,44 75,34 125,46 175,36 225,44 275,35 325,42" />
              <text x="184" y="83" textAnchor="middle" fill="var(--series-1)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">
                DESYNCHRONIZED N FLOWS → 1/&radic;N SMALLER
              </text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>B</i> = <Frac num={<><span className="fn">RTT</span> &middot; <i>C</i></>} den={<>&radic;<i>N</i></>} /></>}
            params={[
              { symbol: "B", meaning: "Reduced buffer for desynchronized flows" },
              { symbol: "RTT", meaning: "Average Round-Trip Time (seconds)", mono: true },
              { symbol: "C", meaning: "Output link capacity (bits/second)" },
              { symbol: "N", meaning: "Number of independent TCP flows" },
            ]}
          />
        </div>
      </div>

      {/* Fig 4.1 IPv4 vs IPv6 Header Diff */}
      <div className="figure-band ed-block">
        <div className="fig-bar">
          <span className="fig-title">Fig 4.1 — IPv4 (20B) vs IPv6 (40B) Bit-Proportional Header Diff</span>
          <div className="fig-controls">
            <label>
              <input type="checkbox" checked={ipv6Diff} onChange={(e) => setIpv6Diff(e.target.checked)} /> Overlay IPv6 Removals &amp; Renames
            </label>
          </div>
        </div>
        <PacketHeaderSvg
          title="IPv4 (20B) vs IPv6 (40B) Header"
          desc="Bit-proportional IPv4 header with optional IPv6 delta overlay."
          rows={IPV46_HEADER_ROWS}
          highlightDiff={ipv6Diff}
          onSelectField={setIpField}
        />
        <div className="fig-telemetry">
          {ipField ? (
            <>
              <strong>
                {ipField.name} (bits {ipField.off}–{ipField.off + ipField.w - 1}, {ipField.w}b):
              </strong>{" "}
              {ipField.desc}
            </>
          ) : (
            "Click any field to inspect IPv4 semantics and IPv6 changes."
          )}
        </div>
      </div>

      {/* Fig 4.2 Fragmentation Calculator & Fig 4.3 Binary LPM */}
      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 4.2 — IPv4 Fragmentation Scale &amp; 8-Byte Offsets</span>
            <div className="fig-controls">
              <label>
                Datagram <input type="number" value={dgram} min={60} max={65535} step={20} style={{ width: "70px" }} onChange={(e) => setDgram(+e.target.value)} />
              </label>
              <label>
                MTU <input type="number" value={mtu} min={68} max={9000} step={8} style={{ width: "66px" }} onChange={(e) => setMtu(+e.target.value)} />
              </label>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox={`0 0 620 ${28 + shownFrags.length * 28}`} style={{ minWidth: "480px" }} role="img" aria-label="IPv4 Fragmentation Scale">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {shownFrags.map((f, i) => {
                const w = Math.max(120, Math.round((f.len / safeMtu) * 560));
                const isLast = f.mf === 0;
                return (
                  <g key={i}>
                    <rect
                      x="16"
                      y={12 + i * 28}
                      width={Math.min(w, 588)}
                      height="22"
                      rx="4"
                      fill={isLast ? "var(--accent-tint)" : "var(--paper-2)"}
                      stroke={isLast ? "var(--accent)" : "var(--ink)"}
                    />
                    <text x="24" y={27 + i * 28} fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                      F{i + 1}: len={f.len} ({f.data}B) · MF={f.mf} · off={f.off}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="fig-telemetry">
            Payload = <strong>{payloadTotal} B</strong> · Max data/frag = &lfloor;({safeMtu}&minus;20)/8&rfloor;&times;8 = <strong>{maxData} B</strong> · Count ={" "}
            <strong>{frags.length}</strong> (reassembled ONLY at destination).
          </div>
          <FormulaUnit
            equation={<><span className="fn">MaxData</span> = <span className="op">&lfloor;</span><Frac num={<><span className="fn">MTU</span> &minus; 20</>} den="8" /><span className="op">&rfloor;</span> &times; 8 &nbsp;&nbsp;|&nbsp;&nbsp; <span className="fn">Offset</span> = <Frac num={<><i>b</i><sub>start</sub></>} den="8" /></>}
            params={[
              { symbol: "MTU", meaning: "Link Maximum Transmission Unit (bytes)", mono: true },
              { symbol: "20", meaning: "Standard IPv4 header size (bytes)" },
              { symbol: <>b<sub>start</sub></>, meaning: "First payload byte index (must be multiple of 8)" },
            ]}
          />
        </div>

        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 4.3 — Binary Longest Prefix Matching</span>
            <div className="fig-controls">
              {LPM_CHOICES.map((c) => (
                <button
                  key={c.ip}
                  type="button"
                  className={`btn-flat${lpmIp === c.ip ? " is-active" : ""}`}
                  onClick={() => setLpmIp(c.ip)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 620 128" style={{ minWidth: "480px" }} role="img" aria-label="Longest Prefix Matching">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {lpmRows.map(({ r, match }, i) => {
                const win = r.port === bestLpm.port;
                return (
                  <g key={r.port}>
                    <rect
                      x="16"
                      y={12 + i * 28}
                      width="588"
                      height="24"
                      rx="4"
                      fill={win ? "var(--accent-tint)" : "var(--paper)"}
                      stroke={win ? "var(--accent)" : match ? "var(--link)" : "var(--rule)"}
                      strokeWidth={win ? 1.2 : 1}
                    />
                    <text x="24" y={28 + i * 28} fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                      {r.p.padEnd(28, "*")} → Port {r.port} {r.len ? `(/${r.len})` : "(default)"}
                    </text>
                    <text
                      x="592"
                      y={28 + i * 28}
                      textAnchor="end"
                      fill={win ? "var(--accent)" : match ? "var(--link)" : "var(--soft)"}
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                      fontWeight="700"
                    >
                      {win ? "WINNER" : match ? "MATCH" : "—"}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="fig-telemetry">
            Dest <code>{lpmIp}</code> → <strong>Output Port {bestLpm.port}</strong> (/{bestLpm.len || "default"})
          </div>
        </div>
      </div>
    </section>
  );
}
