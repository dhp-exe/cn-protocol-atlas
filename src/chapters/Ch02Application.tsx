import { useState } from "react";
import { FormulaUnit, Frac } from "../components/FormulaUnit";
import { SlideFigure } from "../components/SlideFigure";
import { MotionControls } from "../components/MotionControls";
import { useMotionTimeline } from "../hooks/useMotionTimeline";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch02Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

const DNS_STEPS = {
  iter: [
    { a: 0, b: 1, ret: false, lbl: "QUERY", t: "Client queries Local DNS (recursive flag): IP of gaia.cs.umass.edu?" },
    { a: 1, b: 2, ret: false, lbl: "ITER QUERY", t: "Local DNS sends iterative query to Root DNS server." },
    { a: 2, b: 1, ret: true, lbl: "REF .EDU TLD", t: "Root replies with referral to .edu TLD server." },
    { a: 1, b: 3, ret: false, lbl: "ITER QUERY", t: "Local DNS queries .edu TLD server." },
    { a: 3, b: 1, ret: true, lbl: "REF AUTH DNS", t: ".edu TLD replies with referral to authoritative server (dns.umass.edu)." },
    { a: 1, b: 4, ret: false, lbl: "ITER QUERY", t: "Local DNS queries authoritative DNS server." },
    { a: 4, b: 1, ret: true, lbl: "TYPE=A IP", t: "Authoritative server returns Type=A IPv4 address (cached for TTL)." },
    { a: 1, b: 0, ret: true, lbl: "REPLY IP", t: "Local DNS returns resolved IP address to client." },
  ],
  rec: [
    { a: 0, b: 1, ret: false, lbl: "REC QUERY", t: "Client sends recursive query to Local DNS." },
    { a: 1, b: 2, ret: false, lbl: "REC QUERY", t: "Local DNS pushes recursion burden onto Root DNS." },
    { a: 2, b: 3, ret: false, lbl: "REC QUERY", t: "Root DNS directly queries .edu TLD server." },
    { a: 3, b: 4, ret: false, lbl: "REC QUERY", t: ".edu TLD directly queries Authoritative DNS (high upper-tier load)." },
    { a: 4, b: 3, ret: true, lbl: "IP", t: "Authoritative returns IP to .edu TLD." },
    { a: 3, b: 2, ret: true, lbl: "IP", t: ".edu TLD returns IP to Root DNS." },
    { a: 2, b: 1, ret: true, lbl: "IP", t: "Root returns IP to Local DNS." },
    { a: 1, b: 0, ret: true, lbl: "REPLY IP", t: "Local DNS returns IP to client." },
  ],
  cdn: [
    { a: 0, b: 3, ret: false, lbl: "HTTP GET", t: "Client fetches video URL http://video.netcinema.com/6Y7B23V." },
    { a: 0, b: 1, ret: false, lbl: "DNS QUERY", t: "Client's Local DNS queries netcinema.com authoritative DNS." },
    { a: 3, b: 1, ret: true, lbl: "CNAME KINGCDN", t: "netcinema DNS returns CNAME pointing to a1105.KingCDN.com." },
    { a: 1, b: 4, ret: false, lbl: "DNS QUERY", t: "Local DNS queries KingCDN authoritative DNS for nearest replica." },
    { a: 4, b: 1, ret: true, lbl: "REPLICA IP", t: "KingCDN DNS returns IP of optimal CDN media server." },
    { a: 0, b: 4, ret: false, lbl: "DASH STREAM", t: "Client opens TCP + HTTP DASH session directly with KingCDN server." },
  ],
};

function ArrowLabel({ mx, ay, text, color = "var(--soft)" }: { mx: number; ay: number; text: string; color?: string }) {
  const w = Math.max(44, Math.ceil(text.length * 6.8 + 12));
  return (
    <g>
      <rect x={mx - w / 2} y={ay - 20} width={w} height={12} rx={2} fill="var(--paper)" />
      <text x={mx} y={ay - 11} textAnchor="middle" fill={color} fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.04em">
        {text}
      </text>
    </g>
  );
}

function ActorBox({ cx, y, w, h, name, sub, focal = false }: { cx: number; y: number; w: number; h: number; name: string; sub?: string; focal?: boolean }) {
  const x = cx - w / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={focal ? "var(--accent-tint)" : "var(--paper)"}
        stroke={focal ? "var(--accent)" : "var(--ink)"}
        strokeWidth={focal ? 1.2 : 1}
      />
      <text x={cx} y={y + (sub ? 18 : h / 2 + 4)} textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">
        {name}
      </text>
      {sub && (
        <text x={cx} y={y + 32} textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
          {sub}
        </text>
      )}
    </g>
  );
}

export function Ch02Application({ onZoom }: Ch02Props) {
  const [httpTab, setHttpTab] = useState<"10" | "11" | "2" | "3">("10");
  const [httpLoss, setHttpLoss] = useState(false);

  const [dnsMode, setDnsMode] = useState<"iter" | "rec" | "cdn">("iter");
  const dnsList = DNS_STEPS[dnsMode];
  const dnsTimeline = useMotionTimeline({ totalSteps: dnsList.length, intervalMs: 1650 });
  const dnsIdx = Math.min(dnsTimeline.step, dnsList.length - 1);
  const dnsStep = dnsList[dnsIdx];

  const [p2pN, setP2pN] = useState(30);
  const [p2pUs, setP2pUs] = useState(10);

  // DNS diagram helpers
  const xs = [72, 200, 328, 456, 584];
  const dnsActors =
    dnsMode === "cdn"
      ? [["Client", "host"], ["Local DNS", "ISP cache"], ["Root / TLD", "DNS"], ["netcinema", "Auth DNS"], ["KingCDN", "DNS / Media"]]
      : [["Client", "host"], ["Local DNS", "ISP cache"], ["Root DNS", "13 logical"], ["TLD DNS", ".edu"], ["Auth DNS", "umass.edu"]];
  const x1 = xs[dnsStep.a];
  const x2 = xs[dnsStep.b];
  const dir = x2 > x1 ? 1 : -1;
  const isFocal = dnsIdx === dnsList.length - 1 || dnsStep.lbl.includes("CNAME");
  const dnsStroke = isFocal ? "var(--accent)" : dnsStep.ret ? "var(--muted)" : "var(--link)";
  const dnsMarker = isFocal ? "url(#arr-a)" : dnsStep.ret ? "url(#arr-m)" : "url(#arr-l)";

  // P2P scaling plot
  const dcs = (n: number) => n / p2pUs;
  const dp2p = (n: number) => Math.max(1 / p2pUs, n / (p2pUs + n));
  const maxN = 60;
  const maxY = Math.max(6, dcs(maxN));
  const px = (n: number) => 48 + (n / maxN) * 340;
  const py = (v: number) => 124 - (v / maxY) * 96;
  const ptsCS: string[] = [];
  const ptsP2P: string[] = [];
  for (let n = 1; n <= maxN; n += 2) {
    ptsCS.push(`${px(n).toFixed(1)},${py(dcs(n)).toFixed(1)}`);
    ptsP2P.push(`${px(n).toFixed(1)},${py(dp2p(n)).toFixed(1)}`);
  }

  return (
    <section className="ch-band" id="ch02" aria-labelledby="h-ch02">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">02</span>
          <h2 id="h-ch02">Application Layer</h2>
          <span className="layer-depth-pill">L5 · User Space</span>
        </div>
        <span className="ch-index">HTTP/1.1–3 · SMTP · IMAP · DNS · BitTorrent · DASH · CDN · Sockets</span>
      </div>

      {/* Visual Architecture Atlas: Client-Server vs P2P */}
      <div className="ed-grid-2-eq ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Client–Server Paradigm</h3>
          <SlideFigure diagramId="ch02-client-server" onZoom={onZoom} maxHeight={380} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li><strong>End-system execution:</strong> Core routers/switches do not run user applications.</li>
            <li><strong>Client–Server:</strong> Always-on server with permanent IP; clients use dynamic IPs and never talk directly to each other.</li>
          </ul>
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">Peer-to-Peer (P2P) Architecture</h3>
          <SlideFigure diagramId="ch02-p2p-arch" onZoom={onZoom} maxHeight={380} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li><strong>P2P:</strong> No always-on server; arbitrary peers communicate directly; <strong>self-scaling</strong> (new peers add both upload capacity and demand).</li>
          </ul>
        </div>
      </div>

      {/* Wide Socket Boundary + Process Addressing */}
      <div className="ed-grid-wide-img ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Process Sockets &amp; OS Layer Boundary</h3>
          <SlideFigure diagramId="ch02-socket-layers" onZoom={onZoom} wide maxHeight={320} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">Process Addressing &amp; Transport Guarantees</h3>
          <ul className="ed-list">
            <li><strong>Process Addressing:</strong> <code>(IPv4 32b, port 16b)</code>. App owns socket + payload; OS owns transport–physical layers.</li>
            <li><strong>TCP vs UDP:</strong> TCP guarantees reliability, flow control, congestion control—<span className="warn-note">NOT timing, min bandwidth, or security</span>. UDP provides unreliable datagrams only.</li>
            <li><strong>TLS Layer:</strong> Encryption, integrity, and auth over TCP—<span className="warn-note">implemented in the Application Layer</span> via TLS libraries.</li>
          </ul>
        </div>
      </div>

      {/* Wide DNS Hierarchy + Records */}
      <div className="ed-grid-wide-img ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">Distributed Hierarchical DNS Database</h3>
          <SlideFigure diagramId="ch02-dns-hierarchy" onZoom={onZoom} wide maxHeight={300} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">DNS Resolution &amp; Records</h3>
          <ul className="ed-list">
            <li><strong>DNS (UDP <code>53</code>):</strong> 13 logical roots → TLD → Authoritative. Local DNS (ISP proxy) caches TLD entries by <code>TTL</code>.</li>
            <li><strong>DNS Records:</strong> <code>A</code>→IP · <code>CNAME</code>→canonical host · <span className="warn-note"><code>NS</code> &amp; <code>MX</code>→hostnames (need follow-up <code>A</code>)</span>.</li>
          </ul>
        </div>
      </div>

      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Web, HTTP, Caching &amp; Cookies</h3>
          <ul className="ed-list">
            <li><strong>HTTP/1.0 vs 1.1:</strong> Stateless, pull, TCP <code>80</code>. Non-persistent = <code>2·RTT + L/R</code> per object; Persistent (<code>1.1</code>) keeps TCP open (~<code>1·RTT</code> for referenced objects).</li>
            <li><strong>Methods:</strong> <code>GET</code> (URL <code>?params</code>), <code>POST</code> (entity body), <code>HEAD</code> (headers only), <code>PUT</code> (replace at URL).</li>
            <li><strong>Status:</strong> <code>200 OK</code> · <code>301 Moved</code> · <span className="warn-note"><code>304 Not Modified</code> (empty body)</span> · <code>400</code> · <code>404</code> · <code>505</code>.</li>
            <li><strong>Cookies (4 parts):</strong> <code>Set-cookie:</code> response, <code>Cookie:</code> request, host browser file, site DB.</li>
            <li><strong>Conditional GET:</strong> <code>If-modified-since: &lt;date&gt;</code> avoids retransmission when cache is fresh (<code>304</code>).</li>
            <li><strong>HTTP/2 → HTTP/3:</strong> <code>HTTP/2</code> interleaves frames + priority + push (fixes app HOL), <span className="warn-note">but TCP loss stalls all objects</span>; <code>HTTP/3</code> runs over UDP.</li>
          </ul>
        </div>
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Mail, BitTorrent, DASH &amp; Web Cache Delay</h3>
          <ul className="ed-list">
            <li><strong>SMTP (TCP <code>25</code>):</strong> <span className="warn-note">Push only</span>, persistent, 7-bit ASCII, ends <code>CRLF.CRLF</code>. Envelope (<code>MAIL FROM</code>/<code>RCPT TO</code>) &ne; RFC 822 headers (<code>From:</code>/<code>To:</code>).</li>
            <li><strong>Mail Access:</strong> Receiver UA pulls via <strong>IMAP</strong> (<code>143</code>, server folders) or HTTP webmail—never SMTP.</li>
            <li><strong>BitTorrent:</strong> <code>256 Kb</code> chunks; request = <strong>rarest-first</strong>; send = <strong>tit-for-tat</strong> top <strong>4</strong> (every <strong>10s</strong>) + optimistic unchoke (<strong>30s</strong>).</li>
            <li><strong>DASH &amp; CDN:</strong> Client selects chunk bitrate/server from manifest. CDNs: <strong>Enter deep</strong> (Akamai, inside ISPs) vs <strong>Bring home</strong> (Limelight, POP clusters).</li>
          </ul>
          <FormulaUnit
            label="Web Cache Average Delay"
            equation={<><i>D</i><sub>avg</sub> = (1 &minus; <i>h</i>)(<i>D</i><sub>origin</sub> + <i>D</i><sub>access</sub>) + <i>h</i> &middot; <i>D</i><sub>LAN</sub></>}
            params={[
              { symbol: "h", meaning: <>Cache hit rate (0 &le; <i>h</i> &le; 1)</> },
              { symbol: <>D<sub>origin</sub></>, meaning: "External Internet RTT to origin server" },
              { symbol: <>D<sub>access</sub></>, meaning: "Access-link queuing + transmission delay" },
              { symbol: <>D<sub>LAN</sub></>, meaning: "Local institutional LAN delay (~ms)" },
            ]}
          />
        </div>
      </div>

      {/* HTTP Non-Persistent vs Persistent Comparison */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Non-Persistent HTTP/1.0 (Per Object)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 152" style={{ minWidth: "320px" }} role="img" aria-label="Non-Persistent HTTP Time-Space Diagram">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="76" y1="26" x2="76" y2="144" stroke="var(--ink)" strokeWidth="1.6" />
              <line x1="304" y1="26" x2="304" y2="144" stroke="var(--ink)" strokeWidth="1.6" />
              <text x="76" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Client</text>
              <text x="304" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Server</text>
              <line x1="76" y1="32" x2="298" y2="46" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
              <line x1="304" y1="48" x2="82" y2="62" stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
              <line x1="76" y1="64" x2="298" y2="78" stroke="var(--ink)" strokeWidth="1.3" markerEnd="url(#arr-m)" />
              <line x1="304" y1="80" x2="82" y2="96" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
              <text x="190" y="36" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)">SYN (Obj 1)</text>
              <text x="190" y="70" textAnchor="middle" fill="var(--ink)" fontSize="9" fontFamily="var(--font-mono)">GET Obj 1</text>
              <line x1="76" y1="106" x2="298" y2="120" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
              <line x1="304" y1="122" x2="82" y2="138" stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
              <text x="190" y="112" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">New TCP for Obj 2…</text>
              <text x="38" y="66" textAnchor="middle" fill="var(--accent)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">2·RTT</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>T</i><sub>non-pers</sub> = <i>N</i> &middot; <span className="op">(</span>2<span className="fn">RTT</span> + <Frac num={<i>L</i>} den={<i>R</i>} /><span className="op">)</span></>}
            params={[
              { symbol: "N", meaning: "Number of serial HTTP objects fetched" },
              { symbol: "RTT", meaning: "Round-Trip Time (1 TCP + 1 HTTP per object)", mono: true },
              { symbol: "L", meaning: "Object size (bits)" },
              { symbol: "R", meaning: "Link transmission rate (bits/second)" },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Persistent HTTP/1.1 (Pipelined)</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 152" style={{ minWidth: "320px" }} role="img" aria-label="Persistent HTTP Time-Space Diagram">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="76" y1="26" x2="76" y2="144" stroke="var(--ink)" strokeWidth="1.6" />
              <line x1="304" y1="26" x2="304" y2="144" stroke="var(--series-1)" strokeWidth="1.6" />
              <text x="76" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Client</text>
              <text x="304" y="16" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Server</text>
              <line x1="76" y1="32" x2="298" y2="46" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
              <line x1="304" y1="48" x2="82" y2="62" stroke="var(--link)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-l)" />
              <line x1="76" y1="68" x2="298" y2="82" stroke="var(--ink)" strokeWidth="1.3" markerEnd="url(#arr-m)" />
              <line x1="76" y1="78" x2="298" y2="92" stroke="var(--ink)" strokeWidth="1.3" markerEnd="url(#arr-m)" />
              <line x1="76" y1="88" x2="298" y2="102" stroke="var(--ink)" strokeWidth="1.3" markerEnd="url(#arr-m)" />
              <line x1="304" y1="106" x2="82" y2="122" stroke="var(--series-1)" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
              <line x1="304" y1="118" x2="82" y2="134" stroke="var(--series-1)" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
              <text x="190" y="36" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)">1 TCP SYN/ACK</text>
              <text x="190" y="72" textAnchor="middle" fill="var(--ink)" fontSize="9" fontFamily="var(--font-mono)">GET 1, 2, 3 (pipelined)</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>T</i><sub>pers</sub> = 2<span className="fn">RTT</span> + <span className="fn">RTT</span><sub>batch</sub> + <Frac num={<>&Sigma;<i>L</i><sub>i</sub></>} den={<i>R</i>} /></>}
            params={[
              { symbol: "2RTT", meaning: "Single TCP handshake + base HTML fetch", mono: true },
              { symbol: <>RTT<sub>batch</sub></>, meaning: "1 RTT for all pipelined referenced objects", mono: true },
              { symbol: <>&Sigma;L<sub>i</sub></>, meaning: "Total size of all objects (bits)" },
              { symbol: "R", meaning: "Link transmission rate (bits/second)" },
            ]}
          />
        </div>
      </div>

      {/* Fig 2.1 HTTP Evolution Tabs */}
      <div className="figure-band ed-block">
        <div className="fig-bar">
          <span className="fig-title">Fig 2.1 — HTTP Protocol Evolution (Sequence &amp; Stream Multiplexing)</span>
          <div className="fig-controls">
            <label>
              <input type="checkbox" checked={httpLoss} onChange={(e) => setHttpLoss(e.target.checked)} /> Inject Packet Loss
            </label>
          </div>
        </div>
        <div className="tabs-bar" role="tablist" aria-label="HTTP protocol versions">
          {[
            { id: "10" as const, lbl: "HTTP/1.0 Non-Persistent" },
            { id: "11" as const, lbl: "HTTP/1.1 Persistent" },
            { id: "2" as const, lbl: "HTTP/2 Framed TCP" },
            { id: "3" as const, lbl: "HTTP/3 QUIC (UDP)" },
          ].map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={httpTab === t.id} onClick={() => setHttpTab(t.id)}>
              {t.lbl}
            </button>
          ))}
        </div>
        <div className="svg-stage">
          {httpTab === "10" && (
            <svg viewBox="0 0 760 212" style={{ minWidth: "600px" }} role="img" aria-label="Non-Persistent HTTP/1.0 Sequence">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="140" y1="56" x2="140" y2="180" stroke="var(--rule-solid)" strokeDasharray="3,3" />
              <line x1="620" y1="56" x2="620" y2="180" stroke="var(--rule-solid)" strokeDasharray="3,3" />
              <rect x="136" y="64" width="8" height="104" fill="var(--paper-2)" stroke="var(--muted)" strokeWidth="0.8" />
              <rect x="616" y="64" width="8" height="104" fill="var(--paper-2)" stroke="var(--muted)" strokeWidth="0.8" />
              <line x1="144" y1="76" x2="610" y2="76" stroke="var(--link)" strokeWidth="1.2" markerEnd="url(#arr-l)" />
              <ArrowLabel mx={380} ay={76} text="TCP SYN" color="var(--link)" />
              <line x1="616" y1="100" x2="150" y2="100" stroke="var(--muted)" strokeWidth="1" strokeDasharray="5,4" markerEnd="url(#arr-m)" />
              <ArrowLabel mx={380} ay={100} text="SYN-ACK (1 RTT)" />
              <line x1="144" y1="128" x2="610" y2="128" stroke="var(--link)" strokeWidth="1.2" markerEnd="url(#arr-l)" />
              <ArrowLabel mx={380} ay={128} text="GET /index.html + ACK" color="var(--link)" />
              <line x1="616" y1="156" x2="150" y2="156" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="5,4" markerEnd="url(#arr-a)" />
              <ArrowLabel mx={380} ay={156} text="200 OK + OBJECT (2 RTT + L/R)" color="var(--accent)" />
              <ActorBox cx={140} y={12} w={120} h={42} name="Client" sub="ephemeral" />
              <ActorBox cx={620} y={12} w={120} h={42} name="Origin Server" sub="TCP :80" />
              <line x1="24" y1="186" x2="736" y2="186" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="24" y="202" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
                CLOSE AFTER OBJECT · REPEATS 2 RTT + L/R PER REFERENCED OBJECT
              </text>
            </svg>
          )}
          {httpTab === "11" && (
            <svg viewBox="0 0 760 212" style={{ minWidth: "600px" }} role="img" aria-label="Persistent HTTP/1.1 Pipeline">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="140" y1="56" x2="140" y2="172" stroke="var(--rule-solid)" strokeDasharray="3,3" />
              <line x1="620" y1="56" x2="620" y2="172" stroke="var(--rule-solid)" strokeDasharray="3,3" />
              <line x1="140" y1="76" x2="614" y2="76" stroke="var(--link)" strokeWidth="1.2" markerEnd="url(#arr-l)" />
              <ArrowLabel mx={380} ay={76} text="1 TCP HANDSHAKE (1 RTT)" color="var(--link)" />
              <line x1="140" y1="104" x2="614" y2="104" stroke="var(--muted)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
              <ArrowLabel mx={380} ay={104} text="GET O1, O2, O3 (PIPELINED)" />
              <rect x="140" y="124" width="240" height="28" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
              <text x="260" y="142" textAnchor="middle" fill="var(--accent)" fontSize="10.5" fontWeight="700">Large O1 (FCFS head-of-line)</text>
              <rect x="384" y="124" width="112" height="28" rx="4" fill="var(--paper-2)" stroke="var(--muted)" />
              <text x="440" y="142" textAnchor="middle" fill="var(--ink)" fontSize="10">O2 stalls</text>
              <rect x="500" y="124" width="112" height="28" rx="4" fill="var(--paper-2)" stroke="var(--muted)" />
              <text x="556" y="142" textAnchor="middle" fill="var(--ink)" fontSize="10">O3 stalls</text>
              <ActorBox cx={140} y={12} w={120} h={42} name="Client" sub="persistent" />
              <ActorBox cx={620} y={12} w={120} h={42} name="Server" sub="TCP :80" />
              <line x1="24" y1="186" x2="736" y2="186" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="24" y="202" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
                FCFS RESPONSE ORDER CREATES APP-LEVEL HOL BLOCKING
              </text>
            </svg>
          )}
          {httpTab === "2" && (
            <svg viewBox="0 0 760 152" style={{ minWidth: "600px" }} role="img" aria-label="HTTP/2 Interleaved Framing Over Single TCP">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <text x="24" y="24" fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
                SINGLE TCP STREAM · INTERLEAVED FRAMES + PRIORITY + PUSH
              </text>
              <rect x="24" y="36" width="84" height="32" rx="4" fill="var(--paper-2)" stroke="var(--link)" />
              <text x="66" y="56" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">O2.f1</text>
              <rect x="112" y="36" width="84" height="32" rx="4" fill="var(--paper-2)" stroke="var(--series-1)" />
              <text x="154" y="56" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">O3.f1</text>
              <rect x="200" y="36" width="84" height="32" rx="4" fill="var(--paper)" stroke="var(--muted)" />
              <text x="242" y="56" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">O1.f1</text>
              {httpLoss ? (
                <>
                  <rect x="292" y="36" width="440" height="32" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
                  <text x="512" y="56" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="700">
                    TCP PACKET LOSS → ALL OBJECTS (O1, O2, O3) STALL IN RECOVERY
                  </text>
                </>
              ) : (
                <>
                  <rect x="292" y="36" width="84" height="32" rx="4" fill="var(--paper-2)" stroke="var(--link)" />
                  <text x="334" y="56" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">O2.f2 ✓</text>
                  <rect x="380" y="36" width="84" height="32" rx="4" fill="var(--paper-2)" stroke="var(--series-1)" />
                  <text x="422" y="56" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">O3.f2 ✓</text>
                  <rect x="468" y="36" width="264" height="32" rx="4" fill="var(--paper)" stroke="var(--muted)" />
                  <text x="600" y="56" textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontFamily="var(--font-mono)">O1.f2, O1.f3, O1.f4 …</text>
                </>
              )}
              <line x1="24" y1="108" x2="736" y2="108" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="24" y="128" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                {httpLoss
                  ? "TCP RETRANSMISSION FREEZES THE ENTIRE CONNECTION"
                  : "SMALL OBJECTS O2 & O3 COMPLETE WITHOUT WAITING FOR O1 (TOGGLE PACKET LOSS TO TEST TCP FLAW)"}
              </text>
            </svg>
          )}
          {httpTab === "3" && (
            <svg viewBox="0 0 760 152" style={{ minWidth: "600px" }} role="img" aria-label="HTTP/3 Over QUIC Streams">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <text x="24" y="24" fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
                HTTP/3 → QUIC (1-RTT HANDSHAKE · PER-STREAM RDT &amp; CRYPTO · SHARED CC) → UDP
              </text>
              <rect
                x="24"
                y="36"
                width="708"
                height="32"
                rx="4"
                fill={httpLoss ? "var(--accent-tint)" : "var(--paper)"}
                stroke={httpLoss ? "var(--accent)" : "var(--muted)"}
                strokeWidth={httpLoss ? 1.2 : 1}
              />
              <text x="36" y="56" fill={httpLoss ? "var(--accent)" : "var(--ink)"} fontSize="11" fontWeight="600">
                Stream 1 (O1): {httpLoss ? "UDP datagram lost → ONLY Stream 1 retransmits" : "TLS Crypto 1 → RDT 1 → Shared Congestion Control → UDP"}
              </text>
              <rect x="24" y="76" width="708" height="32" rx="4" fill="var(--paper-2)" stroke="var(--series-1)" strokeWidth="1" />
              <text x="36" y="96" fill="var(--series-1)" fontSize="11" fontWeight="700">
                Stream 2 (O2): {httpLoss ? "UNAFFECTED — O2 delivers immediately (Zero cross-stream HOL)" : "TLS Crypto 2 → RDT 2 → Shared Congestion Control → UDP"}
              </text>
              <line x1="24" y1="120" x2="736" y2="120" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="24" y="138" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
                QUIC = APP LAYER OVER UDP · INDEPENDENT STREAMS · SHARED CONGESTION STATE
              </text>
            </svg>
          )}
        </div>
      </div>

      {/* Client-Server vs P2P Distribution Time Formulas */}
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Client–Server Distribution Time</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 118" style={{ minWidth: "320px" }} role="img" aria-label="Client-Server Distribution Topology">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="90" y1="58" x2="276" y2="24" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#arr-a)" />
              <line x1="90" y1="58" x2="276" y2="58" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#arr-a)" />
              <line x1="90" y1="58" x2="276" y2="92" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#arr-a)" />
              <rect x="24" y="36" width="84" height="44" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" />
              <text x="66" y="56" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Server</text>
              <text x="66" y="70" textAnchor="middle" fill="var(--accent)" fontSize="9" fontFamily="var(--font-mono)">u_s sends N·F</text>
              {[24, 58, 92].map((y, i) => (
                <g key={i}>
                  <rect x="282" y={y - 14} width="74" height="28" rx="4" fill="var(--paper)" stroke="var(--ink)" />
                  <text x="319" y={y + 4} textAnchor="middle" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    Peer {i + 1} (d_{i + 1})
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>D</i><sub>cs</sub> &ge; <span className="fn">max</span><span className="op">{`{`}</span> <Frac num={<><i>N</i><i>F</i></>} den={<><i>u</i><sub>s</sub></>} />, <Frac num={<i>F</i>} den={<><i>d</i><sub>min</sub></>} /> <span className="op">{`}`}</span></>}
            params={[
              { symbol: "F", meaning: "File size to distribute (bits)" },
              { symbol: "N", meaning: "Number of downloading clients (peers)" },
              { symbol: <>u<sub>s</sub></>, meaning: "Server upload bandwidth (bits/second)" },
              { symbol: <>d<sub>min</sub></>, meaning: "Slowest client download bandwidth (bps)" },
            ]}
          />
        </div>
        <div className="cmp-col">
          <div className="fig-bar"><span className="fig-title">Peer-to-Peer (P2P) Distribution Time</span></div>
          <div className="svg-stage">
            <svg viewBox="0 0 380 118" style={{ minWidth: "320px" }} role="img" aria-label="Peer-to-Peer Distribution Topology">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="108" y1="58" x2="262" y2="24" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
              <line x1="300" y1="38" x2="300" y2="76" stroke="var(--series-1)" strokeWidth="1.4" markerEnd="url(#arr-s1)" />
              <line x1="264" y1="32" x2="206" y2="80" stroke="var(--series-1)" strokeWidth="1.4" markerEnd="url(#arr-s1)" />
              <line x1="230" y1="92" x2="262" y2="92" stroke="var(--series-1)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
              <rect x="24" y="36" width="84" height="44" rx="4" fill="var(--paper-2)" stroke="var(--link)" />
              <text x="66" y="56" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Server</text>
              <text x="66" y="70" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)">u_s (&ge;1 copy)</text>
              <rect x="266" y="10" width="86" height="28" rx="4" fill="var(--paper)" stroke="var(--series-1)" />
              <text x="309" y="28" textAnchor="middle" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">Peer 1 (u_1)</text>
              <rect x="148" y="78" width="82" height="28" rx="4" fill="var(--paper)" stroke="var(--series-1)" />
              <text x="189" y="96" textAnchor="middle" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">Peer 2 (u_2)</text>
              <rect x="266" y="78" width="86" height="28" rx="4" fill="var(--paper)" stroke="var(--series-1)" />
              <text x="309" y="96" textAnchor="middle" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">Peer 3 (u_3)</text>
            </svg>
          </div>
          <FormulaUnit
            equation={<><i>D</i><sub>P2P</sub> &ge; <span className="fn">max</span><span className="op">{`{`}</span> <Frac num={<i>F</i>} den={<><i>u</i><sub>s</sub></>} />, <Frac num={<i>F</i>} den={<><i>d</i><sub>min</sub></>} />, <Frac num={<><i>N</i><i>F</i></>} den={<><i>u</i><sub>s</sub> + &Sigma;<i>u</i><sub>i</sub></>} /> <span className="op">{`}`}</span></>}
            params={[
              { symbol: "F", meaning: "File size to distribute (bits)" },
              { symbol: "N", meaning: "Number of peers in torrent" },
              { symbol: <>u<sub>s</sub></>, meaning: "Server upload bandwidth (bits/second)" },
              { symbol: <>u<sub>i</sub></>, meaning: <>Upload bandwidth of peer <i>i</i> (bits/second)</> },
              { symbol: <>d<sub>min</sub></>, meaning: "Slowest peer download bandwidth (bps)" },
            ]}
          />
        </div>
      </div>

      {/* Fig 2.2 DNS Animated Stepper & Fig 2.3 P2P Plot */}
      <div className="ed-grid-2">
        <div className="ed-col ed-block" ref={dnsTimeline.containerRef}>
          <div className="fig-bar">
            <span className="fig-title">Fig 2.2 — DNS Resolution &amp; CDN CNAME Sequence</span>
            <div className="fig-controls">
              <select
                aria-label="DNS mode"
                value={dnsMode}
                onChange={(e) => {
                  setDnsMode(e.target.value as "iter" | "rec" | "cdn");
                  dnsTimeline.reset();
                }}
              >
                <option value="iter">Iterated Query</option>
                <option value="rec">Recursive Query</option>
                <option value="cdn">CDN CNAME Redirection</option>
              </select>
              <MotionControls
                isPlaying={dnsTimeline.isPlaying}
                step={dnsIdx}
                totalSteps={dnsList.length}
                speed={dnsTimeline.speed}
                onTogglePlay={dnsTimeline.togglePlay}
                onPrev={dnsTimeline.prev}
                onNext={dnsTimeline.next}
                onReset={dnsTimeline.reset}
                onSpeedChange={dnsTimeline.setSpeed}
              />
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 656 140" style={{ minWidth: "520px" }} role="img" aria-label="DNS Resolution Sequence">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {xs.map((x) => (
                <line key={x} x1={x} y1="54" x2={x} y2="124" stroke="var(--rule-solid)" strokeDasharray="3,3" />
              ))}
              <line
                x1={x1}
                y1="96"
                x2={x2 - dir * 4}
                y2="96"
                stroke={dnsStroke}
                strokeWidth={isFocal ? 1.5 : 1.2}
                strokeDasharray={dnsStep.ret ? "5,4" : undefined}
                markerEnd={dnsMarker}
              />
              <ArrowLabel mx={(x1 + x2) / 2} ay={96} text={dnsStep.lbl} color={isFocal ? "var(--accent)" : "var(--soft)"} />
              {dnsActors.map(([n, sub], i) => (
                <ActorBox key={n} cx={xs[i]} y={12} w={108} h={40} name={n} sub={sub} focal={i === dnsStep.b && isFocal} />
              ))}
            </svg>
          </div>
          <div className="fig-telemetry">
            <strong>[{dnsIdx + 1}/{dnsList.length}]</strong> {dnsStep.t}
          </div>
        </div>

        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 2.3 — Client–Server vs P2P Distribution Time</span>
            <div className="fig-controls">
              <label>
                <i>N</i> <input type="range" min="5" max="60" value={p2pN} onChange={(e) => setP2pN(+e.target.value)} /> <span>{p2pN}</span>
              </label>
              <label>
                <i>u<sub>s</sub>/u</i> <input type="range" min="2" max="20" value={p2pUs} onChange={(e) => setP2pUs(+e.target.value)} /> <span>{p2pUs}</span>
              </label>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 440 152" style={{ minWidth: "360px" }} role="img" aria-label="P2P vs Client-Server Scaling">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="48" y1="20" x2="48" y2="124" stroke="var(--ink)" strokeWidth="1" />
              <line x1="48" y1="124" x2="396" y2="124" stroke="var(--ink)" strokeWidth="1" />
              <polyline fill="none" stroke="var(--accent)" strokeWidth="1.8" points={ptsCS.join(" ")} />
              <polyline fill="none" stroke="var(--series-1)" strokeWidth="1.8" strokeDasharray="6,4" points={ptsP2P.join(" ")} />
              <circle cx={px(p2pN)} cy={py(dcs(p2pN))} r="4" fill="var(--accent)" />
              <circle cx={px(p2pN)} cy={py(dp2p(p2pN))} r="4" fill="var(--paper)" stroke="var(--series-1)" strokeWidth="2" />
              <text x="394" y={Math.max(24, py(dcs(maxN)) - 4)} textAnchor="end" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                D_cs (linear)
              </text>
              <text x="394" y={py(dp2p(maxN)) - 8} textAnchor="end" fill="var(--series-1)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">
                D_P2P (bounded &lt; 1 hr)
              </text>
              <text x="220" y="142" textAnchor="middle" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)">
                Peers N (F/u = 1 hr, d_min &ge; u_s)
              </text>
            </svg>
          </div>
          <div className="fig-telemetry">
            <strong>N={p2pN}, u_s/u={p2pUs}:</strong> D_cs = <strong>{dcs(p2pN).toFixed(2)} hr</strong> · D_P2P = <strong>{dp2p(p2pN).toFixed(2)} hr</strong>
          </div>
        </div>
      </div>

      {/* Socket API Table */}
      <div className="table-wrapper ed-block" tabIndex={0} role="region" aria-labelledby="cap-sock">
        <table>
          <caption id="cap-sock">Socket API Contrast: UDP vs TCP</caption>
          <thead>
            <tr>
              <th>Aspect</th>
              <th>UDP (<code>SOCK_DGRAM</code>)</th>
              <th>TCP (<code>SOCK_STREAM</code>)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Transport Model</th>
              <td data-label="UDP">Unreliable datagrams, no setup</td>
              <td data-label="TCP">Reliable, in-order byte stream (&quot;pipe&quot;)</td>
            </tr>
            <tr>
              <th>Server Sockets</th>
              <td data-label="UDP">Single socket serves all clients</td>
              <td data-label="TCP">Welcoming socket + <code>connectionSocket</code> per client</td>
            </tr>
            <tr>
              <th>Handshake</th>
              <td data-label="UDP">None (<code>bind</code> on server only)</td>
              <td data-label="TCP">Client <code>connect()</code> &harr; Server <code>listen()</code> / <code>accept()</code></td>
            </tr>
            <tr>
              <th>Send / Recv</th>
              <td data-label="UDP"><code>sendto(data, (IP, port))</code> / <code>recvfrom(buf)</code></td>
              <td data-label="TCP"><code>send(data)</code> / <code>recv(buf)</code></td>
            </tr>
            <tr>
              <th>Close</th>
              <td data-label="UDP">Keep single server socket open</td>
              <td data-label="TCP">Close <code>connectionSocket</code>, keep welcoming socket open</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
