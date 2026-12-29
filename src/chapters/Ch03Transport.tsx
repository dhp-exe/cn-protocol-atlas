import { useState } from "react";
import { FormulaUnit, Frac } from "../components/FormulaUnit";
import { PacketHeaderSvg } from "../components/PacketHeaderSvg";
import { SlideFigure } from "../components/SlideFigure";
import { RdtFsmMotion } from "../components/motion/RdtFsmMotion";
import { PipeliningMotion, TcpHandshakeMotion } from "../components/motion/TcpAndPipeliningMotion";
import { TCP_HEADER_ROWS, UDP_HEADER_ROWS, type PacketField } from "../data/packetHeaders";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch03Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

export function Ch03Transport({ onZoom }: Ch03Props) {
  const [hdrTab, setHdrTab] = useState<"tcp" | "udp">("tcp");
  const [pickedField, setPickedField] = useState<PacketField | null>(null);

  const [ccAlgo, setCcAlgo] = useState<"reno" | "tahoe" | "cubic">("reno");
  const [ccHist, setCcHist] = useState([{ r: 0, cwnd: 1, ss: 16, phase: "Slow Start" }]);
  const [ccWmax, setCcWmax] = useState(16);
  const [ccCubicT, setCcCubicT] = useState(0);

  const curCC = ccHist[ccHist.length - 1];
  const maxR = Math.max(16, ccHist.length + 2);
  const maxC = Math.max(24, ...ccHist.map((h) => h.cwnd), curCC.ss + 4);
  const ccPx = (r: number) => 48 + (r / maxR) * 556;
  const ccPy = (c: number) => 124 - (c / maxC) * 96;
  const ccPts = ccHist.map((h) => `${ccPx(h.r).toFixed(1)},${ccPy(h.cwnd).toFixed(1)}`).join(" ");

  const stepCC = () => {
    let nc = curCC.cwnd;
    let np = curCC.phase;
    if (curCC.cwnd < curCC.ss && curCC.phase === "Slow Start") {
      nc = Math.min(curCC.ss, curCC.cwnd * 2);
      np = nc >= curCC.ss ? "Congestion Avoidance" : "Slow Start";
    } else if (ccAlgo === "cubic") {
      const nt = ccCubicT + 1;
      setCcCubicT(nt);
      nc = Math.max(1, 0.25 * Math.pow(nt - 4, 3) + ccWmax);
      np = "CUBIC";
    } else {
      nc = curCC.cwnd + 1;
      np = "Congestion Avoidance";
    }
    setCcHist((prev) => [...prev, { r: curCC.r + 1, cwnd: nc, ss: curCC.ss, phase: np }]);
  };

  const dup3CC = () => {
    const nss = Math.max(2, Math.floor(curCC.cwnd / 2));
    setCcWmax(curCC.cwnd);
    setCcCubicT(0);
    if (ccAlgo === "tahoe") {
      setCcHist((p) => [...p, { r: curCC.r + 1, cwnd: 1, ss: nss, phase: "Slow Start" }]);
    } else if (ccAlgo === "reno") {
      setCcHist((p) => [...p, { r: curCC.r + 1, cwnd: nss, ss: nss, phase: "Fast Recovery → CA" }]);
    } else {
      setCcHist((p) => [...p, { r: curCC.r + 1, cwnd: Math.max(1, curCC.cwnd * 0.7), ss: nss, phase: "CUBIC Backoff" }]);
    }
  };

  const timeoutCC = () => {
    const nss = Math.max(2, Math.floor(curCC.cwnd / 2));
    setCcWmax(curCC.cwnd);
    setCcCubicT(0);
    setCcHist((p) => [...p, { r: curCC.r + 1, cwnd: 1, ss: nss, phase: "Slow Start (Timeout)" }]);
  };

  const resetCC = () => {
    setCcHist([{ r: 0, cwnd: 1, ss: 16, phase: "Slow Start" }]);
    setCcWmax(16);
    setCcCubicT(0);
  };

  return (
    <section className="ch-band" id="ch03" aria-labelledby="h-ch03">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">03</span>
          <h2 id="h-ch03">Transport Layer</h2>
          <span className="layer-depth-pill">L4 · OS Kernel End-to-End</span>
        </div>
        <span className="ch-index">Mux/Demux · UDP · rdt1–3 · GBN vs SR · TCP · Congestion Control · QUIC</span>
      </div>

      <div className="ed-grid-2-eq">
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Mux/Demux, UDP &amp; Checksum</h3>
          <SlideFigure diagramId="ch03-tcp-demux" onZoom={onZoom} maxHeight={360} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li>
              <strong>Process Demux:</strong> <strong>UDP</strong> uses 2-tuple <code>(dst IP, dst port)</code>—different clients hitting same port enter the <strong>same socket</strong>. <strong>TCP</strong> uses 4-tuple <code>(src IP, src port, dst IP, dst port)</code>—separate socket per connection.
            </li>
            <li><strong>UDP (8B header):</strong> <code>length</code> includes the <strong>8B header</strong> + payload.</li>
            <li>
              <strong>1&apos;s-Complement Checksum:</strong> Sum 16-bit words, <span className="warn-note">wrap around MSB carry (+1 to LSB)</span>, invert bits. Equal checksum does <strong>NOT guarantee zero errors</strong> (compensating bit flips cancel).
            </li>
          </ul>
        </div>
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Reliable Data Transfer Evolution &amp; QUIC 1-RTT</h3>
          <SlideFigure diagramId="ch03-quic-handshake" onZoom={onZoom} maxHeight={360} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li><strong>rdt1.0 → 2.0:</strong> Reliable channel → checksum + ACK/NAK + retransmit (fails if ACK/NAK corrupts).</li>
            <li><strong>rdt2.1 → 2.2:</strong> Adds <strong>1-bit seq# {`{0,1}`}</strong>; <code>rdt2.2</code> removes NAKs via <code>ACK0</code>/<code>ACK1</code>.</li>
            <li><strong>rdt3.0 (Alternating-Bit):</strong> Adds <strong>countdown timer</strong> for packet loss; ignores duplicate ACK on premature timeout.</li>
          </ul>
        </div>
      </div>

      {/* Motion 3.1: RDT 2.2 / 3.0 FSM + Channel Recovery */}
      <RdtFsmMotion />

      {/* Stop-and-Wait vs Pipelining */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Stop-and-Wait Utilization (rdt3.0)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 192" style={{ minWidth: "320px" }} role="img" aria-label="Stop-and-Wait Time-Space Diagram">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <text x="80" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="700">Sender</text>
              <text x="300" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="700">Receiver</text>
              <line x1="80" y1="26" x2="80" y2="164" stroke="var(--ink)" strokeWidth="2" />
              <line x1="300" y1="26" x2="300" y2="164" stroke="var(--ink)" strokeWidth="2" />
              <text x="48" y="38" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="Georgia, serif"><tspan fontStyle="italic">S</tspan> = 0</text>
              <text x="332" y="66" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="Georgia, serif"><tspan fontStyle="italic">R</tspan> = 0</text>
              <text x="48" y="96" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="Georgia, serif"><tspan fontStyle="italic">S</tspan> = 1</text>
              <text x="332" y="124" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="Georgia, serif"><tspan fontStyle="italic">R</tspan> = 1</text>
              <text x="48" y="152" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="Georgia, serif"><tspan fontStyle="italic">S</tspan> = 0</text>
              <line x1="80" y1="34" x2="294" y2="62" stroke="var(--ink)" strokeWidth="1.4" markerEnd="url(#arr-m)" />
              <text x="190" y="42" textAnchor="middle" fill="var(--ink)" fontSize="10.5" transform="rotate(7.4 190 42)">Frame 0</text>
              <line x1="300" y1="64" x2="86" y2="92" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
              <text x="190" y="72" textAnchor="middle" fill="var(--accent)" fontSize="10.5" fontWeight="600" transform="rotate(-7.4 190 72)">ACK 1</text>
              <line x1="80" y1="92" x2="294" y2="120" stroke="var(--ink)" strokeWidth="1.4" markerEnd="url(#arr-m)" />
              <text x="190" y="100" textAnchor="middle" fill="var(--ink)" fontSize="10.5" transform="rotate(7.4 190 100)">Frame 1</text>
              <line x1="300" y1="122" x2="86" y2="150" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
              <text x="190" y="130" textAnchor="middle" fill="var(--accent)" fontSize="10.5" fontWeight="600" transform="rotate(-7.4 190 130)">ACK 0</text>
              <line x1="20" y1="172" x2="360" y2="172" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="190" y="186" textAnchor="middle" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)">1 PKT PER RTT (IDLE WAIT)</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>U</i> = <Frac num={<><i>L</i> / <i>R</i></>} den={<><span className="fn">RTT</span> + <i>L</i> / <i>R</i></>} /></>}
            params={[
              { symbol: "L", meaning: "Packet size (bits)" },
              { symbol: "R", meaning: "Transmission rate (bits/second)" },
              { symbol: "L / R", meaning: "Time needed to transmit one packet" },
              { symbol: "RTT", meaning: "Round-Trip Time", mono: true },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Pipelining Utilization (N Packets in Flight)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 192" style={{ minWidth: "320px" }} role="img" aria-label="Pipelining Time-Space Diagram">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <text x="80" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="700">Sender</text>
              <text x="300" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="700">Receiver</text>
              <line x1="80" y1="26" x2="80" y2="164" stroke="var(--series-3)" strokeWidth="2" />
              <line x1="300" y1="26" x2="300" y2="164" stroke="var(--series-1)" strokeWidth="2" />
              {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                  <text x="66" y={36 + i * 14} textAnchor="end" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">{i}</text>
                  <line x1="80" y1={32 + i * 14} x2="294" y2={48 + i * 14} stroke="var(--link)" strokeWidth="1.4" markerEnd="url(#arr-l)" />
                </g>
              ))}
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <text x="314" y={52 + i * 14} fill="var(--series-1)" fontSize="10" fontFamily="var(--font-mono)">{i}</text>
                  <line x1="300" y1={48 + i * 14} x2="86" y2={104 + i * 14} stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
                </g>
              ))}
              {[4, 5, 6].map((v, i) => (
                <g key={v}>
                  <text x="66" y={112 + i * 16} textAnchor="end" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">{v}</text>
                  <line x1="80" y1={108 + i * 16} x2="294" y2={124 + i * 16} stroke="var(--link)" strokeWidth="1.4" markerEnd="url(#arr-l)" />
                </g>
              ))}
              <line x1="20" y1="172" x2="360" y2="172" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="190" y="186" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">N PKTS IN FLIGHT BEFORE 1ST ACK</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>U</i> = <Frac num={<><i>N</i> &middot; (<i>L</i> / <i>R</i>)</>} den={<><span className="fn">RTT</span> + <i>L</i> / <i>R</i></>} /></>}
            params={[
              { symbol: "N", meaning: "Number of pipelined packets in flight" },
              { symbol: "L", meaning: "Packet size (bits)" },
              { symbol: "R", meaning: "Transmission rate (bits/second)" },
              { symbol: "L / R", meaning: "Time needed to transmit one packet" },
              { symbol: "RTT", meaning: "Round-Trip Time", mono: true },
            ]}
          />
        </div>
      </div>

      {/* Fig 3.1 Bit-Proportional Header Structures */}
      <div className="figure-band ed-block">
        <div className="fig-bar">
          <span className="fig-title">Fig 3.1 — Bit-Proportional Header Structures (Click Any Field)</span>
        </div>
        <div className="tabs-bar" role="tablist" aria-label="Transport headers">
          <button type="button" role="tab" aria-selected={hdrTab === "tcp"} onClick={() => { setHdrTab("tcp"); setPickedField(null); }}>
            TCP Header (160 bits / 20 B)
          </button>
          <button type="button" role="tab" aria-selected={hdrTab === "udp"} onClick={() => { setHdrTab("udp"); setPickedField(null); }}>
            UDP Header (64 bits / 8 B)
          </button>
        </div>
        {hdrTab === "tcp" ? (
          <PacketHeaderSvg title="RFC 793 TCP Header (20 Bytes)" desc="Bit-proportional 32-bit rows for TCP header." rows={TCP_HEADER_ROWS} onSelectField={setPickedField} />
        ) : (
          <PacketHeaderSvg title="RFC 768 UDP Header (8 Bytes)" desc="Bit-proportional 32-bit rows for UDP header." rows={UDP_HEADER_ROWS} onSelectField={setPickedField} />
        )}
        <div className="fig-telemetry">
          {pickedField ? (
            <>
              <strong>
                {pickedField.name} (bits {pickedField.off}–{pickedField.off + pickedField.w - 1}, {pickedField.w}b):
              </strong>{" "}
              {pickedField.desc}
            </>
          ) : (
            "Click any field to inspect bit offsets, width, and protocol semantics."
          )}
        </div>
      </div>

      {/* GBN vs SR Table + Animated Pipelining */}
      <div className="ed-grid-2-rev">
        <div className="ed-col ed-block">
          <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="cap-gbn" style={{ margin: 0 }}>
            <table>
              <caption id="cap-gbn">Go-Back-N vs Selective Repeat</caption>
              <thead>
                <tr><th>Attribute</th><th>Go-Back-N</th><th>Selective Repeat</th></tr>
              </thead>
              <tbody>
                <tr><th>ACK</th><td data-label="GBN">Cumulative <code>ACK(n)</code></td><td data-label="SR">Individual <code>ACK(n)</code></td></tr>
                <tr><th>Timers</th><td data-label="GBN">1 timer (oldest unACKed)</td><td data-label="SR">1 timer per unACKed pkt</td></tr>
                <tr><th>Timeout(<i>n</i>)</th><td data-label="GBN">Resends <code>n</code> + all higher</td><td data-label="SR">Resends <strong>only <code>n</code></strong></td></tr>
                <tr><th>Rx Buffer</th><td data-label="GBN">Discard out-of-order</td><td data-label="SR">Buffer out-of-order</td></tr>
                <tr><th>Max Window</th><td data-label="GBN"><i>N</i> &le; 2<sup><i>k</i></sup> &minus; 1</td><td data-label="SR"><span className="warn-note"><i>N</i> &le; 2<sup><i>k</i>&minus;1</sup></span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <PipeliningMotion />
      </div>

      {/* Window Bounds Comparison */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Go-Back-N Window Bound</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 62" style={{ minWidth: "300px" }} role="img" aria-label="Go-Back-N 8-Slot Sequence Space">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <g key={i}>
                  <rect
                    x={20 + i * 40}
                    y="12"
                    width="38"
                    height="26"
                    rx="2"
                    fill={i < 7 ? "var(--paper-2)" : "var(--paper)"}
                    stroke={i < 7 ? "var(--link)" : "var(--rule-solid)"}
                    strokeDasharray={i === 7 ? "3,2" : undefined}
                  />
                  <text x={39 + i * 40} y="29" textAnchor="middle" fill={i < 7 ? "var(--ink)" : "var(--soft)"} fontSize="10.5" fontFamily="var(--font-mono)">
                    {i}
                  </text>
                </g>
              ))}
              <text x="160" y="54" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                k=3 → 7 of 8 slots usable (2^k − 1)
              </text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>N</i><sub>GBN</sub> &le; 2<sup><i>k</i></sup> &minus; 1</>}
            params={[
              { symbol: <>N<sub>GBN</sub></>, meaning: "Maximum sender window size (packets)" },
              { symbol: "k", meaning: "Sequence number field width (bits)" },
              { symbol: <>2<sup>k</sup></>, meaning: "Total distinct sequence numbers" },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Selective Repeat Window Bound</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 62" style={{ minWidth: "300px" }} role="img" aria-label="Selective Repeat 8-Slot Sequence Space">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <g key={i}>
                  <rect
                    x={20 + i * 40}
                    y="12"
                    width="38"
                    height="26"
                    rx="2"
                    fill={i < 4 ? "var(--accent-tint)" : "var(--paper)"}
                    stroke={i < 4 ? "var(--accent)" : "var(--rule-solid)"}
                    strokeDasharray={i >= 4 ? "3,2" : undefined}
                  />
                  <text x={39 + i * 40} y="29" textAnchor="middle" fill={i < 4 ? "var(--accent)" : "var(--soft)"} fontSize="10.5" fontFamily="var(--font-mono)">
                    {i}
                  </text>
                </g>
              ))}
              <text x="140" y="54" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                k=3 → &le; 4 slots (half space 2^(k−1))
              </text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>N</i><sub>SR</sub> &le; 2<sup><i>k</i>&minus;1</sup></>}
            params={[
              { symbol: <>N<sub>SR</sub></>, meaning: <>Max window size (&le; half of seq space)</> },
              { symbol: "k", meaning: "Sequence number field width (bits)" },
              { symbol: <>2<sup>k&minus;1</sup></>, meaning: "Half of sequence space (prevents wrap bug)" },
            ]}
          />
        </div>
      </div>

      {/* TCP Seq/Ack, Congestion Control, QUIC */}
      <div className="ed-grid-3">
        <div className="ed-col ed-block">
          <h3 className="eyebrow">TCP Seq/Ack, RTT &amp; Flow Control</h3>
          <ul className="ed-list">
            <li><strong>Byte-stream offsets:</strong> <code>Seq#</code> = first data byte; <code>Ack#</code> = <strong>next expected byte</strong> (cumulative).</li>
            <li><strong>Timeout vs GBN:</strong> On timeout, TCP resends <span className="warn-note">ONLY the single oldest unACKed segment</span>.</li>
            <li><strong>Delayed ACK:</strong> Wait &le;<code>500 ms</code> for 2nd in-order segment; out-of-order/gap-fill ACKs immediately.</li>
            <li><strong>Fast Retransmit:</strong> <strong>3 duplicate ACKs</strong> (= 4 total ACKs) trigger immediate resend before timeout.</li>
          </ul>
          <FormulaUnit
            label="RTT EWMA & Timeout"
            equation={
              <>
                <i>Est</i> = (1 &minus; &alpha;)<i>Est</i> + &alpha; &middot; <i>Sample</i>
                <br />
                <i>Dev</i> = (1 &minus; &beta;)<i>Dev</i> + &beta; &middot; |<i>Sample</i> &minus; <i>Est</i>|
                <br />
                <i>Timeout</i> = <i>Est</i> + 4 &middot; <i>Dev</i>
              </>
            }
            params={[
              { symbol: "Sample", meaning: "Measured RTT (ignore retransmissions)" },
              { symbol: <>&alpha; = 0.125</>, meaning: <>EWMA smoothing weight for <i>Est</i></> },
              { symbol: <>&beta; = 0.25</>, meaning: <>EWMA weight for RTT deviation <i>Dev</i></> },
            ]}
          />
          <FormulaUnit
            label="TCP Flow Control"
            equation={<><span className="fn">rwnd</span> = <span className="fn">RcvBuffer</span> &minus; (<span className="fn">LastByteRcvd</span> &minus; <span className="fn">LastByteRead</span>)</>}
            params={[
              { symbol: "rwnd", meaning: "Free receiver window advertised (bytes)", mono: true },
              { symbol: "RcvBuffer", meaning: "Allocated socket receive buffer (bytes)", mono: true },
              { symbol: "LastByteRcvd", meaning: "Highest byte received into buffer", mono: true },
              { symbol: "LastByteRead", meaning: "Highest byte read by application", mono: true },
            ]}
          />
        </div>
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Congestion Control &amp; Fairness</h3>
          <ul className="ed-list">
            <li><strong>Slow Start:</strong> <code>cwnd = 1 MSS</code>, +1 MSS per ACK (<span className="warn-note">exponential: 2&times;/RTT</span>) until <code>cwnd &ge; ssthresh</code>.</li>
            <li><strong>Congestion Avoidance (AIMD):</strong> +1 MSS per RTT (linear).</li>
            <li><strong>Timeout (Tahoe &amp; Reno):</strong> <code>ssthresh = cwnd/2</code>, <code>cwnd = 1 MSS</code> → Slow Start.</li>
            <li><strong>3 Dup ACKs:</strong> <strong>Tahoe</strong> drops to <code>1 MSS</code>; <strong>Reno</strong> sets <code>cwnd = ssthresh + 3 MSS</code> (Fast Recovery → CA).</li>
            <li><strong>CUBIC:</strong> <code>W(t) = C(t&minus;K)&sup3; + W<sub>max</sub></code> (fast recovery far from <i>W</i><sub>max</sub>, cautious near <i>W</i><sub>max</sub>).</li>
            <li><strong>ECN:</strong> Router sets IP ToS <code>ECN=11</code> → Receiver sets TCP <code>ECE=1</code> → Sender cuts rate &amp; sets <code>CWR=1</code>.</li>
            <li><strong>Fairness:</strong> AIMD shares <i>R/K</i> equally <span className="warn-note">only when RTTs are equal</span>.</li>
          </ul>
        </div>
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Throughput &amp; QUIC (HTTP/3)</h3>
          <FormulaUnit
            label="Average TCP Throughput (Sawtooth)"
            equation={<><i>T</i><sub>avg</sub> = <Frac num="3" den="4" /> &middot; <Frac num={<i>W</i>} den={<span className="fn">RTT</span>} /></>}
            params={[
              { symbol: "W", meaning: "Peak window size where loss occurs (bytes)" },
              { symbol: "RTT", meaning: "Round-Trip Time (seconds)", mono: true },
            ]}
          />
          <FormulaUnit
            label="Mathis Loss-Rate Throughput"
            equation={<><i>T</i><sub>Mathis</sub> = <Frac num={<>1.22 &middot; <span className="fn">MSS</span></>} den={<><span className="fn">RTT</span> &middot; &radic;<i>L</i></>} /></>}
            params={[
              { symbol: "MSS", meaning: "Maximum Segment Size (bytes)", mono: true },
              { symbol: "RTT", meaning: "Round-Trip Time (seconds)", mono: true },
              { symbol: "L", meaning: <>Segment loss probability (e.g., 2&times;10<sup>&minus;10</sup>)</> },
            ]}
          />
          <ul className="ed-list" style={{ marginTop: "10px" }}>
            <li><strong>QUIC Layer:</strong> Application-layer protocol over <strong>UDP</strong> (<code>HTTP/3 → QUIC → UDP → IP</code>).</li>
            <li><strong>1-RTT Handshake:</strong> Combines transport + TLS crypto setup in 1 RTT (vs 2 serial handshakes).</li>
            <li><strong>Streams:</strong> Independent RDT &amp; encryption per stream (no cross-stream HOL blocking) sharing <strong>one congestion controller</strong>.</li>
          </ul>
        </div>
      </div>

      {/* Fig 3.3 TCP Handshake Motion + Fig 3.4 CC Trajectory */}
      <div className="ed-grid-2">
        <TcpHandshakeMotion />
        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 3.4 — Congestion Window Trajectory</span>
            <div className="fig-controls">
              <select aria-label="Congestion algorithm" value={ccAlgo} onChange={(e) => setCcAlgo(e.target.value as "reno" | "tahoe" | "cubic")}>
                <option value="reno">TCP Reno</option>
                <option value="tahoe">TCP Tahoe</option>
                <option value="cubic">TCP CUBIC</option>
              </select>
              <button type="button" className="btn-flat" onClick={stepCC}>+1 RTT</button>
              <button type="button" className="btn-flat" onClick={dup3CC}>3 Dup ACK</button>
              <button type="button" className="btn-flat" onClick={timeoutCC}>Timeout</button>
              <button type="button" className="btn-flat" onClick={resetCC}>Reset</button>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 632 152" style={{ minWidth: "500px" }} role="img" aria-label="TCP Congestion Window Chart">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="48" y1="20" x2="48" y2="124" stroke="var(--ink)" strokeWidth="1" />
              <line x1="48" y1="124" x2="612" y2="124" stroke="var(--ink)" strokeWidth="1" />
              <line x1="48" y1={ccPy(curCC.ss)} x2="612" y2={ccPy(curCC.ss)} stroke="var(--series-3)" strokeWidth="1.2" strokeDasharray="5,4" />
              <text x="608" y={ccPy(curCC.ss) - 4} textAnchor="end" fill="var(--series-3)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                ssthresh = {curCC.ss}
              </text>
              <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={ccPts} />
              {ccHist.map((h) => (
                <circle key={h.r} cx={ccPx(h.r)} cy={ccPy(h.cwnd)} r="3" fill="var(--accent)" />
              ))}
              <text x="330" y="142" textAnchor="middle" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)">
                RTT Rounds
              </text>
            </svg>
          </div>
          <div className="fig-telemetry">
            <strong>{ccAlgo.toUpperCase()}</strong> · r={curCC.r} · <strong>cwnd={curCC.cwnd.toFixed(1)} MSS</strong> · ssthresh={curCC.ss} · {curCC.phase}
          </div>
        </div>
      </div>
    </section>
  );
}
