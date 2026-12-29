import { useState } from "react";
import { FormulaUnit } from "../components/FormulaUnit";
import { SlideFigure } from "../components/SlideFigure";
import { DistanceVectorMotion } from "../components/motion/DistanceVectorMotion";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch05Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

const DIJK_POS: Record<string, [number, number]> = {
  u: [48, 76],
  v: [152, 28],
  x: [152, 124],
  w: [276, 28],
  y: [276, 124],
  z: [380, 76],
};
const DIJK_EDGES: [string, string, number][] = [
  ["u", "v", 2],
  ["u", "x", 1],
  ["u", "w", 5],
  ["v", "x", 2],
  ["v", "w", 3],
  ["x", "w", 3],
  ["x", "y", 1],
  ["w", "y", 1],
  ["w", "z", 5],
  ["y", "z", 2],
];
const DIJK_STEPS = [
  { N: ["u"], d: { v: "2,u", w: "5,u", x: "1,u", y: "∞", z: "∞" }, msg: "Init N'={u}. Direct neighbor costs: D(v)=2, D(w)=5, D(x)=1." },
  { N: ["u", "x"], d: { v: "2,u", w: "4,x", x: "1,u", y: "2,x", z: "∞" }, msg: "Add x (1). Relax neighbors: D(w)=min(5,1+3)=4,x; D(y)=2,x." },
  { N: ["u", "x", "y"], d: { v: "2,u", w: "3,y", x: "1,u", y: "2,x", z: "4,y" }, msg: "Tie v=2, y=2 → add y. Relax: D(w)=min(4,2+1)=3,y; D(z)=4,y." },
  { N: ["u", "x", "y", "v"], d: { v: "2,u", w: "3,y", x: "1,u", y: "2,x", z: "4,y" }, msg: "Add v (2). No lower path found." },
  { N: ["u", "x", "y", "v", "w"], d: { v: "2,u", w: "3,y", x: "1,u", y: "2,x", z: "4,y" }, msg: "Add w (3). D(z)=min(4,3+5)=4 stays 4,y." },
  { N: ["u", "x", "y", "v", "w", "z"], d: { v: "2,u", w: "3,y", x: "1,u", y: "2,x", z: "4,y" }, msg: "Complete! Table at u: v→(u,v), {x,y,w,z}→(u,x)." },
];

export function Ch05ControlPlane({ onZoom }: Ch05Props) {
  const [dijkIdx, setDijkIdx] = useState(0);
  const [bgpSc, setBgpSc] = useState<"hotpotato" | "aspath" | "localpref">("hotpotato");

  const dijkCur = DIJK_STEPS[dijkIdx];
  const win2a = bgpSc === "hotpotato";
  const bgpReason =
    bgpSc === "hotpotato"
      ? "Local Pref and AS-PATH tie → Hot Potato selects NEXT-HOP 2a (OSPF 201 < 263)."
      : bgpSc === "aspath"
      ? "Local Pref ties → Shortest AS-PATH selects 2c (2 AS hops < 3 AS hops), overriding Hot Potato."
      : "Tier 1 Local Preference overrides AS-PATH and OSPF cost → 2c wins.";

  return (
    <section className="ch-band" id="ch05" aria-labelledby="h-ch05">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">05</span>
          <h2 id="h-ch05">Network Layer — Control Plane</h2>
          <span className="layer-depth-pill">L3 · Routing &amp; SDN (ms)</span>
        </div>
        <span className="ch-index">Dijkstra (LS) · Bellman-Ford (DV) · OSPF · BGP · SDN · ICMP · SNMP vs NETCONF</span>
      </div>

      {/* LS vs DV Table */}
      <div className="table-wrapper ed-block" tabIndex={0} role="region" aria-labelledby="cap-lsdv">
        <table>
          <caption id="cap-lsdv">Link State (Dijkstra) vs Distance Vector (Bellman-Ford)</caption>
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Link State (LS)</th>
              <th>Distance Vector (DV)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Knowledge Scope</th>
              <td data-label="LS">Global topology flooded to all nodes</td>
              <td data-label="DV">Decentralized; exchanges vectors with direct neighbors only</td>
            </tr>
            <tr>
              <th>Core Step</th>
              <td data-label="LS"><i>D</i>(<i>v</i>) = min(<i>D</i>(<i>v</i>), <i>D</i>(<i>w</i>) + <i>c<sub>w,v</sub></i>)</td>
              <td data-label="DV"><i>D<sub>x</sub></i>(<i>y</i>) = min<sub><i>v</i></sub>{`{`}<i>c<sub>x,v</sub></i> + <i>D<sub>v</sub></i>(<i>y</i>){`}`}</td>
            </tr>
            <tr>
              <th>Complexity</th>
              <td data-label="LS">Compute <i>O</i>(<i>n</i><sup>2</sup>) / <i>O</i>(<i>n</i> log <i>n</i>) · Msgs <i>O</i>(<i>n</i><sup>2</sup>) / <i>O</i>(<i>n</i>|<i>E</i>|)</td>
              <td data-label="DV">Iterative, async; converges 1 hop/round on change</td>
            </tr>
            <tr>
              <th>Pathology</th>
              <td data-label="LS">Route oscillations under traffic-dependent link costs</td>
              <td data-label="DV">Good news fast; <span className="warn-note">bad news slow (count-to-infinity)</span>; Poisoned Reverse fixes 2-node loops only</td>
            </tr>
            <tr>
              <th>Fault Blast Radius</th>
              <td data-label="LS">Faulty router lies only about adjacent links</td>
              <td data-label="DV">Faulty router advertising <code>0</code> cost causes network-wide black-holing</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* LS vs DV Formulas */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Link State — Dijkstra Relaxation</span></div>
          <FormulaUnit
            equation={<><i>D</i>(<i>v</i>) = <span className="fn">min</span><span className="op">(</span><i>D</i>(<i>v</i>), <i>D</i>(<i>w</i>) + <i>c</i><sub><i>w</i>,<i>v</i></sub><span className="op">)</span></>}
            params={[
              { symbol: "D(v)", meaning: <>Current least-cost estimate from source to <i>v</i></> },
              { symbol: "w", meaning: <>Newly finalized node added to <i>N</i>&apos;</> },
              { symbol: <>c<sub>w,v</sub></>, meaning: <>Direct link cost between <i>w</i> and neighbor <i>v</i></> },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Distance Vector — Bellman-Ford Update</span></div>
          <FormulaUnit
            equation={<><i>D</i><sub><i>x</i></sub>(<i>y</i>) = <span className="fn">min</span><sub><i>v</i></sub> <span className="op">{`{`}</span> <i>c</i><sub><i>x</i>,<i>v</i></sub> + <i>D</i><sub><i>v</i></sub>(<i>y</i>) <span className="op">{`}`}</span></>}
            params={[
              { symbol: <>D<sub>x</sub>(y)</>, meaning: <>Estimated least cost from node <i>x</i> to <i>y</i></> },
              { symbol: "v", meaning: <>Direct neighbor of node <i>x</i></> },
              { symbol: <>c<sub>x,v</sub></>, meaning: <>Direct link cost from <i>x</i> to neighbor <i>v</i></> },
              { symbol: <>D<sub>v</sub>(y)</>, meaning: <>Neighbor <i>v</i>&apos;s advertised cost to <i>y</i></> },
            ]}
          />
        </div>
      </div>

      {/* Fig 5.1 Dijkstra Stepper & Motion 5.1 Distance Vector */}
      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 5.1 — Dijkstra Least-Cost Path Stepper</span>
            <div className="fig-controls">
              <button type="button" className="btn-flat" onClick={() => setDijkIdx((i) => Math.max(0, i - 1))}>Prev</button>
              <button type="button" className="btn-flat" onClick={() => setDijkIdx((i) => Math.min(5, i + 1))}>Next</button>
              <button type="button" className="btn-flat" onClick={() => setDijkIdx(0)}>Reset</button>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 428 152" style={{ minWidth: "360px" }} role="img" aria-label="Dijkstra Link-State Graph">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {DIJK_EDGES.map(([a, b, c]) => {
                const [x1, y1] = DIJK_POS[a];
                const [x2, y2] = DIJK_POS[b];
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;
                return (
                  <g key={`${a}-${b}`}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--rule-solid)" strokeWidth="1.4" />
                    <rect x={mx - 8} y={my - 8} width="16" height="14" rx="2" fill="var(--paper)" />
                    <text x={mx} y={my + 3} textAnchor="middle" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                      {c}
                    </text>
                  </g>
                );
              })}
              {Object.entries(DIJK_POS).map(([k, [x, y]]) => {
                const inN = dijkCur.N.includes(k);
                return (
                  <g key={k}>
                    <circle
                      cx={x}
                      cy={y}
                      r="16"
                      fill={inN ? "var(--accent-tint)" : "var(--paper)"}
                      stroke={inN ? "var(--accent)" : "var(--ink)"}
                      strokeWidth={inN ? 1.5 : 1}
                    />
                    <text x={x} y={y + 4} textAnchor="middle" fill={inN ? "var(--accent)" : "var(--ink)"} fontSize="12" fontWeight="700">
                      {k}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Dijkstra relaxation table" style={{ margin: "8px 0 0" }}>
            <table>
              <thead>
                <tr><th>N&apos;</th><th>D(v),p</th><th>D(w),p</th><th>D(x),p</th><th>D(y),p</th><th>D(z),p</th></tr>
              </thead>
              <tbody>
                <tr>
                  <th>{`{${dijkCur.N.join(",")}}`}</th>
                  <td>{dijkCur.d.v}</td>
                  <td>{dijkCur.d.w}</td>
                  <td>{dijkCur.d.x}</td>
                  <td>{dijkCur.d.y}</td>
                  <td>{dijkCur.d.z}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="fig-telemetry">
            <strong>[{dijkIdx}/5]</strong> {dijkCur.msg}
          </div>
        </div>

        <div className="ed-col" style={{ paddingLeft: "20px" }}>
          <DistanceVectorMotion />
        </div>
      </div>

      {/* Wide Hierarchical OSPF & BGP Policy */}
      <div className="ed-grid-wide-img ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Hierarchical OSPF (Backbone Area 0, ABRs &amp; ASBR)</h3>
          <SlideFigure diagramId="ch05-hierarchical-ospf" onZoom={onZoom} wide maxHeight={380} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">Intra-AS (OSPF) vs Inter-AS (BGP)</h3>
          <ul className="ed-list">
            <li>
              <strong>OSPF (RFC 2328):</strong> Link-state (Dijkstra), <span className="warn-note">directly over IP (protocol 89)</span>, authenticated, multiple equal-cost paths. Hierarchy: <strong>Area 0 (Backbone)</strong> + Local Areas, <strong>ABR</strong> (area border), <strong>ASBR</strong> (boundary).
            </li>
            <li>
              <strong>BGP (&quot;Glue of the Internet&quot;):</strong> Path-vector over <span className="warn-note">TCP (port 179)</span>. <code>eBGP</code> (inter-AS) + <code>iBGP</code> (intra-AS distribution + OSPF for next-hop reachability).
            </li>
            <li>
              <strong>BGP Messages &amp; Policy:</strong> <code>OPEN</code>, <code>UPDATE</code>, <code>KEEPALIVE</code>, <code>NOTIFICATION</code>. ISPs carry transit traffic only for paying customers (never free peer-to-peer transit).
            </li>
          </ul>
          <div className="formula-strip">
            <div className="f-lbl">BGP Route Selection Priority</div>
            <div className="f-math">1. Local Pref &gt; 2. Shortest AS-PATH &gt; 3. Closest NEXT-HOP (Hot Potato) &gt; 4. Tie-break</div>
          </div>
        </div>
      </div>

      {/* Wide SDN Control Plane, ICMP & Management */}
      <div className="ed-grid-wide-img ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">SDN Three-Layer Architecture &amp; OpenFlow Separation</h3>
          <SlideFigure diagramId="ch05-sdn-layers" onZoom={onZoom} wide maxHeight={420} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">SDN Control, ICMP &amp; Management</h3>
          <ul className="ed-list">
            <li>
              <strong>SDN 3 Layers:</strong> Data-plane switches → Logically centralized, physically distributed Controller (Comm / State / Northbound REST) → Control apps.
            </li>
            <li>
              <strong>OpenFlow (TCP):</strong> Switch→Ctrl (<code>packet-in</code>, <code>port-status</code>, <code>flow-removed</code>); Ctrl→Switch (<code>modify-state</code>, <code>packet-out</code>). ODL uses SAL; ONOS uses Intent + distributed core.
            </li>
            <li>
              <strong>ICMP &amp; Traceroute:</strong> Ping = <code>8/0</code> &amp; <code>0/0</code>. Traceroute routers reply <span className="warn-note"><code>11/0</code> (TTL expired)</span>; destination replies <span className="warn-note"><code>3/3</code> (Port unreachable)</span>.
            </li>
            <li>
              <strong>SNMP vs NETCONF/YANG:</strong> SNMP/SMI/MIB monitors individual devices over UDP; NETCONF/YANG executes XML RPCs over TLS with <span className="warn-note">atomic commit &amp; rollback</span>.
            </li>
          </ul>
        </div>
      </div>

      {/* Fig 5.3 BGP Hot-Potato Topology */}
      <div className="figure-band ed-block">
        <div className="fig-bar">
          <span className="fig-title">Fig 5.3 — BGP 4-Tier Selection Funnel &amp; Hot-Potato Topology</span>
          <div className="fig-controls">
            <select aria-label="BGP route decision scenario" value={bgpSc} onChange={(e) => setBgpSc(e.target.value as "hotpotato" | "aspath" | "localpref")}>
              <option value="hotpotato">Tier 1 &amp; 2 Tie → Hot Potato (2a @ OSPF 201)</option>
              <option value="aspath">Unequal AS-PATH → Shortest AS-PATH (2c)</option>
              <option value="localpref">Higher Local Preference on 2c → Policy Wins</option>
            </select>
          </div>
        </div>
        <div className="svg-stage">
          <svg viewBox="0 0 740 144" style={{ minWidth: "580px" }} role="img" aria-label="BGP Route Selection">
            <rect width="100%" height="100%" fill="var(--paper)" />
            <rect x="16" y="12" width="232" height="120" rx="8" fill="var(--paper)" stroke="var(--rule-solid)" strokeDasharray="4,3" />
            <text x="28" y="28" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">INSIDE AS2 (OSPF)</text>
            <path d="M 88 72 L 132 72 Q 140 72 140 64 L 140 52 Q 140 44 148 44 L 180 44" fill="none" stroke={win2a ? "var(--accent)" : "var(--muted)"} strokeWidth={win2a ? 1.8 : 1} />
            <path d="M 88 72 L 132 72 Q 140 72 140 80 L 140 96 Q 140 104 148 104 L 180 104" fill="none" stroke={!win2a ? "var(--accent)" : "var(--muted)"} strokeWidth={!win2a ? 1.8 : 1} />
            <rect x="148" y="34" width="32" height="12" rx="2" fill="var(--paper)" />
            <text x="164" y="43" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">201</text>
            <rect x="148" y="94" width="32" height="12" rx="2" fill="var(--paper)" />
            <text x="164" y="103" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">263</text>

            <rect x="32" y="52" width="56" height="40" rx="6" fill="var(--paper)" stroke="var(--ink)" />
            <text x="60" y="70" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">2d</text>
            <text x="60" y="84" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">iBGP</text>

            <rect x="180" y="24" width="56" height="38" rx="6" fill={win2a ? "var(--accent-tint)" : "var(--paper)"} stroke={win2a ? "var(--accent)" : "var(--ink)"} />
            <text x="208" y="42" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">2a</text>
            <text x="208" y="56" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">eBGP</text>

            <rect x="180" y="84" width="56" height="38" rx="6" fill={!win2a ? "var(--accent-tint)" : "var(--paper)"} stroke={!win2a ? "var(--accent)" : "var(--ink)"} />
            <text x="208" y="102" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">2c</text>
            <text x="208" y="116" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">eBGP</text>

            <line x1="288" y1="20" x2="288" y2="124" stroke="var(--rule)" strokeWidth="1" />
            <text x="308" y="36" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">DECISION FUNNEL (PRIORITY ORDER)</text>
            <text x="308" y="58" fill={bgpSc === "localpref" ? "var(--accent)" : "var(--ink)"} fontSize="11.5" fontWeight={bgpSc === "localpref" ? 700 : 500}>
              1. Local Preference: {bgpSc === "localpref" ? "2c higher → 2c WINS" : "Tie"}
            </text>
            <text x="308" y="80" fill={bgpSc === "aspath" ? "var(--accent)" : "var(--ink)"} fontSize="11.5" fontWeight={bgpSc === "aspath" ? 700 : 500}>
              2. Shortest AS-PATH: {bgpSc === "aspath" ? "2c (2 hops) < 2a (3 hops) → 2c WINS" : "Tie"}
            </text>
            <text x="308" y="102" fill={win2a ? "var(--accent)" : "var(--muted)"} fontSize="11.5" fontWeight={win2a ? 700 : 500}>
              3. Hot Potato (min OSPF): 2a (201) &lt; 2c (263) {win2a ? "→ 2a WINS" : ""}
            </text>
          </svg>
        </div>
        <div className="fig-telemetry">{bgpReason}</div>
      </div>
    </section>
  );
}
