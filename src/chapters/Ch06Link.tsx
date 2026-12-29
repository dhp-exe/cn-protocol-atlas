import { FormulaUnit, Frac } from "../components/FormulaUnit";
import { MotionControls } from "../components/MotionControls";
import { SlideFigure } from "../components/SlideFigure";
import type { SlideDiagramMeta } from "../data/slideDiagrams";
import { useMotionTimeline } from "../hooks/useMotionTimeline";

interface Ch06Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

const DAY_STEPS = [
  { p: "1. DHCP", mac: "Client → FF-FF-FF-FF-FF-FF", ip: "0.0.0.0 → 255.255.255.255", m: "Broadcast DHCP Discover/Request yields own IP, mask, router IP, DNS IP." },
  { p: "2. ARP", mac: "Client → FF-FF-FF-FF-FF-FF (Unicast reply)", ip: "Local subnet only", m: "ARPs for FIRST-HOP ROUTER MAC (not Google's MAC)." },
  { p: "3. DNS", mac: "Client → Router_Left_MAC (rewrites per hop)", ip: "Client_IP → DNS_IP (fixed)", m: "UDP :53 query routed to DNS; returns target IP." },
  { p: "4. TCP 3-Way", mac: "Rewrites at every L3 router", ip: "Client_IP → Web_IP (fixed)", m: "SYN → SYNACK → ACK across intra/inter-AS paths." },
  { p: "5. HTTP GET", mac: "Rewrites at every L3 router", ip: "Client_IP ↔ Web_IP (fixed)", m: "GET request sent into TCP socket; server returns HTML." },
];

export function Ch06Link({ onZoom }: Ch06Props) {
  const dayTimeline = useMotionTimeline({ totalSteps: DAY_STEPS.length, intervalMs: 1750 });
  const dayIdx = Math.min(dayTimeline.step, DAY_STEPS.length - 1);
  const s = DAY_STEPS[dayIdx];

  return (
    <section className="ch-band is-basic" id="ch06" aria-labelledby="h-ch06">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">06</span>
          <h2 id="h-ch06">The Link Layer &amp; LANs</h2>
          <span className="layer-depth-pill">L2 · Frames &amp; MAC</span>
        </div>
        <span className="ch-index">CRC · ALOHA · CSMA/CD · MAC/ARP · Ethernet · Switches vs Routers · VLANs · MPLS</span>
      </div>

      {/* Wide 802.1Q VLAN Trunk Frame Format */}
      <div className="ed-grid-wide-img ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">802.1Q VLAN Tagged Frame Format</h3>
          <SlideFigure diagramId="ch06-vlan-trunk" onZoom={onZoom} wide maxHeight={340} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">MAC, ARP, Ethernet &amp; VLANs</h3>
          <ul className="ed-list">
            <li><strong>MAC vs IP:</strong> MAC = 48-bit flat (<code>FF-FF-FF-FF-FF-FF</code> broadcast); IP = 32-bit hierarchical.</li>
            <li><strong>ARP (Same Subnet Only):</strong> Query = <strong>Broadcast</strong>; Reply = <strong>Unicast</strong> (TTL ~20m). Remote dest → host ARPs for <strong>first-hop router&apos;s MAC</strong>.</li>
            <li><strong>Cross-Subnet Rule:</strong> <span className="warn-note">IP src/dst stay fixed end-to-end; MAC src/dst rewrite at every router hop</span>.</li>
            <li><strong>Ethernet (802.3):</strong> Connectionless, unreliable (CRC fail → silent drop).</li>
            <li><strong>VLANs (802.1Q):</strong> Trunk port inserts 4B tag (<code>TPID 0x8100</code> + 12b VLAN ID; CRC recomputed) to isolate L2 broadcast domains.</li>
            <li><strong>MPLS &amp; Data Centers:</strong> MPLS adds 20b label between L2 &amp; L3. DCs: Border → Tier-1 → Tier-2 → TOR → Racks + Load Balancers.</li>
          </ul>
        </div>
      </div>

      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Error Detection &amp; MAC Protocols</h3>
          <ul className="ed-list">
            <li><strong>NIC:</strong> Implements Link + Physical layers. Link-layer reliable delivery is used on high-BER wireless links, rarely on wired links.</li>
            <li><strong>Parity:</strong> 1D detects odd bit errors; <strong>2D detects &amp; corrects single-bit errors</strong>.</li>
            <li>
              <strong>CRC:</strong> <i>d</i>-bit data, <strong>(<i>r</i>+1)-bit generator <i>G</i></strong>, <strong><i>r</i>-bit remainder <i>R</i></strong> (mod-2 XOR). Detects <span className="warn-note">all burst errors &le; <i>r</i> bits</span> + odd errors.
            </li>
            <li><strong>CSMA/CD Backoff:</strong> After <i>m</i>-th collision, pick <i>K</i> &isin; {`{0..2^m−1}`}, wait <i>K</i> &times; 512 bit times.</li>
          </ul>
          <FormulaUnit
            label="CSMA/CD Efficiency & CRC Remainder"
            equation={
              <>
                &eta;<sub>CSMA/CD</sub> = <Frac num="1" den={<>1 + 5 &middot; <i>t</i><sub>prop</sub> / <i>t</i><sub>trans</sub></>} /> &nbsp;&nbsp;|&nbsp;&nbsp; <i>R</i> = <span className="fn">rem</span><sub>2</sub><span className="op">[</span><Frac num={<><i>D</i> &middot; 2<sup><i>r</i></sup></>} den={<i>G</i>} /><span className="op">]</span>
              </>
            }
            params={[
              { symbol: <>t<sub>prop</sub></>, meaning: "Max one-way signal propagation time" },
              { symbol: <>t<sub>trans</sub></>, meaning: "Time to transmit a maximum-size frame" },
              { symbol: "D, r, G", meaning: <><i>d</i>-bit data, <i>r</i> check bits, (<i>r</i>+1)-bit generator</> },
            ]}
          />
        </div>

        <div className="ed-col ed-block">
          <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="cap-swrtr" style={{ margin: 0 }}>
            <table>
              <caption id="cap-swrtr">Switch (L2) vs Router (L3)</caption>
              <thead>
                <tr><th>Property</th><th>Switch</th><th>Router</th></tr>
              </thead>
              <tbody>
                <tr><th>Header</th><td data-label="Switch">L2 MAC</td><td data-label="Router">L3 IP</td></tr>
                <tr><th>Table</th><td data-label="Switch">Self-learning</td><td data-label="Router">OSPF / BGP</td></tr>
                <tr><th>Config</th><td data-label="Switch">Plug-and-play</td><td data-label="Router">IP/subnet setup</td></tr>
                <tr><th>L2 Broadcast</th><td data-label="Switch">Floods</td><td data-label="Router"><strong>Isolates</strong></td></tr>
                <tr><th>Loops</th><td data-label="Switch">Spanning tree</td><td data-label="Router">Arbitrary (TTL)</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Pure ALOHA (Unslotted)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 96" style={{ minWidth: "300px" }} role="img" aria-label="Pure ALOHA Vulnerable Window">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <rect x="130" y="20" width="100" height="22" rx="2" fill="var(--accent-tint)" stroke="var(--accent)" />
              <text x="180" y="35" textAnchor="middle" fill="var(--accent)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700">Frame [t0, t0+T]</text>
              <rect x="52" y="48" width="100" height="22" rx="2" fill="var(--paper-2)" stroke="var(--muted)" strokeDasharray="3,2" />
              <text x="102" y="63" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">collides!</text>
              <rect x="208" y="48" width="100" height="22" rx="2" fill="var(--paper-2)" stroke="var(--muted)" strokeDasharray="3,2" />
              <text x="258" y="63" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">collides!</text>
              <line x1="30" y1="84" x2="330" y2="84" stroke="var(--ink)" strokeWidth="1" />
              <text x="180" y="94" textAnchor="middle" fill="var(--accent)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">VULNERABLE SPAN = 2·T</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>S</i><sub>pure</sub> = <Frac num="1" den={<>2<i>e</i></>} /> &approx; 0.18</>}
            params={[
              { symbol: <>S<sub>pure</sub></>, meaning: "Maximum throughput efficiency (18%)" },
              { symbol: "2T", meaning: <>Vulnerable collision window [<i>t</i><sub>0</sub>&minus;<i>T</i>, <i>t</i><sub>0</sub>+<i>T</i>]</> },
              { symbol: "e", meaning: <>Euler&apos;s number (&approx; 2.71828)</> },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Slotted ALOHA (Synchronized Slots)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 360 96" style={{ minWidth: "300px" }} role="img" aria-label="Slotted ALOHA Vulnerable Window">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {[30, 130, 230].map((x) => (
                <line key={x} x1={x} y1="14" x2={x} y2="80" stroke="var(--rule-solid)" strokeDasharray="3,2" />
              ))}
              <rect x="132" y="20" width="96" height="22" rx="2" fill="var(--paper-2)" stroke="var(--series-1)" strokeWidth="1.3" />
              <text x="180" y="35" textAnchor="middle" fill="var(--series-1)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700">Slot [t0, t0+T]</text>
              <rect x="132" y="48" width="96" height="22" rx="2" fill="var(--paper)" stroke="var(--muted)" strokeDasharray="3,2" />
              <text x="180" y="63" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">same slot only</text>
              <line x1="30" y1="84" x2="330" y2="84" stroke="var(--ink)" strokeWidth="1" />
              <text x="180" y="94" textAnchor="middle" fill="var(--series-1)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">VULNERABLE SPAN = 1·T (2&times; EFFICIENCY)</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>S</i><sub>slotted</sub> = <Frac num="1" den={<i>e</i>} /> &approx; 0.37</>}
            params={[
              { symbol: <>S<sub>slotted</sub></>, meaning: "Maximum throughput efficiency (37%)" },
              { symbol: "T", meaning: <>Single synchronized slot window [<i>t</i><sub>0</sub>, <i>t</i><sub>0</sub>+<i>T</i>]</> },
              { symbol: "e", meaning: <>Euler&apos;s number (&approx; 2.71828)</> },
            ]}
          />
        </div>
      </div>

      <div className="ed-grid-2">
        <div className="ed-col ed-block" ref={dayTimeline.containerRef}>
          <div className="fig-bar">
            <span className="fig-title">Fig 6.1 — End-to-End Web Request (L2 MAC Rewrite vs Fixed L3 IP)</span>
            <MotionControls
              isPlaying={dayTimeline.isPlaying}
              step={dayIdx}
              totalSteps={DAY_STEPS.length}
              speed={dayTimeline.speed}
              onTogglePlay={dayTimeline.togglePlay}
              onPrev={dayTimeline.prev}
              onNext={dayTimeline.next}
              onReset={dayTimeline.reset}
              onSpeedChange={dayTimeline.setSpeed}
            />
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 620 108" style={{ minWidth: "500px" }} role="img" aria-label="End-to-End Web Request Headers">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="204" y1="54" x2="264" y2="54" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#arr-a)" />
              <rect x="12" y="22" width="192" height="64" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
              <text x="108" y="42" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">{s.p}</text>
              <text x="108" y="58" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">L2 changes · L3 fixed</text>
              <rect x="268" y="18" width="336" height="72" rx="6" fill="var(--paper-2)" stroke="var(--ink)" />
              <text x="282" y="42" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">L2 MAC: {s.mac}</text>
              <text x="282" y="66" fill="var(--link)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">L3 IP:  {s.ip}</text>
            </svg>
          </div>
          <div className="fig-telemetry">
            <strong>[{dayIdx + 1}/5]</strong> {s.m}
          </div>
        </div>

        <div className="ed-col ed-block">
          <div className="fig-bar"><span className="fig-title">Fig 6.2 — Random-Access Channel Efficiency Benchmark</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 460 128" style={{ minWidth: "380px" }} role="img" aria-label="MAC Efficiency Comparison">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <text x="16" y="24" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">CSMA/CD (t_prop &ll; t_trans)</text>
              <rect x="200" y="12" width="220" height="16" rx="2" fill="var(--accent-tint)" stroke="var(--accent)" />
              <text x="428" y="24" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">~100%</text>
              <text x="16" y="56" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">Slotted ALOHA (1/e)</text>
              <rect x="200" y="44" width="81" height="16" rx="2" fill="var(--paper-2)" stroke="var(--link)" />
              <text x="289" y="56" fill="var(--link)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">37%</text>
              <text x="16" y="88" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">Pure ALOHA (1/2e)</text>
              <rect x="200" y="76" width="40" height="16" rx="2" fill="var(--paper-2)" stroke="var(--muted)" />
              <text x="248" y="88" fill="var(--muted)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">18%</text>
              <line x1="16" y1="106" x2="444" y2="106" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="16" y="120" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)">
                PURE ALOHA VULNERABLE WINDOW = 2 FRAME TIMES (HALF OF SLOTTED)
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
