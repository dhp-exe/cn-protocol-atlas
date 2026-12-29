import { useState } from "react";
import { SlideFigure } from "../components/SlideFigure";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch07Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

export function Ch07Wireless({ onZoom }: Ch07Props) {
  const [wlTab, setWlTab] = useState<"rts" | "mob">("rts");
  const [mobMode, setMobMode] = useState<"indirect" | "direct">("indirect");
  const ind = mobMode === "indirect";

  return (
    <section className="ch-band is-basic" id="ch07" aria-labelledby="h-ch07">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">07</span>
          <h2 id="h-ch07">Wireless &amp; Mobile Networks</h2>
          <span className="layer-depth-pill">L1–2 · RF &amp; Cellular</span>
        </div>
        <span className="ch-index">SNR/BER · Hidden Terminal · 802.11 CSMA/CA · 4G/5G EPC · Indirect vs Direct Mobility · TCP Impact</span>
      </div>

      {/* 802.11 BSS + 4G LTE EPC Slide Figures */}
      <div className="ed-grid-2-eq ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">IEEE 802.11 (WiFi) Architecture, CSMA/CA &amp; CDMA</h3>
          <SlideFigure diagramId="ch07-80211-bss" onZoom={onZoom} maxHeight={400} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li><strong>Hardships &amp; Rate Adaptation:</strong> Path loss, interference (2.4 GHz), multipath. Higher SNR → lower BER; modulates BPSK 1M &harr; QAM256 8M.</li>
            <li><strong>Hidden Terminal:</strong> A &amp; B hear each other, B &amp; C hear each other, <strong>A &amp; C cannot hear each other</strong> → collide at B.</li>
            <li><strong>Why CSMA/CA (No CD):</strong> Strong Tx drowns weak Rx + hidden terminals prevent collision detection at receiver.</li>
            <li><strong>Timing &amp; 4 MAC Addresses:</strong> Sense idle <code>DIFS</code> → send frame; mandatory ACK after <code>SIFS</code> (SIFS &lt; DIFS). <code>Addr1</code>=Rx, <code>Addr2</code>=Tx, <span className="warn-note"><code>Addr3</code>=Router interface MAC behind AP</span>, <code>Addr4</code>=Ad-hoc only.</li>
          </ul>
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">4G/5G Cellular EPC, Mobility &amp; TCP Loss Trap</h3>
          <SlideFigure diagramId="ch07-4g-epc" onZoom={onZoom} maxHeight={400} />
          <ul className="ed-list" style={{ marginTop: "8px" }}>
            <li><strong>4G EPC:</strong> Control = <strong>HSS</strong> (IMSI DB) + <strong>MME</strong> (auth, handover); Data = <strong>eNodeB &harr; S-GW &harr; P-GW</strong> via <strong>GTP-U/UDP tunnels</strong>.</li>
            <li><strong>5G NR:</strong> FR2 mmWave (24–52 GHz) pico-cells + MIMO (10&times; rate/latency, 100&times; capacity).</li>
            <li><strong>Indirect vs Direct Routing:</strong> Indirect (triangle via Home) is transparent; Direct (lookup Care-of-Address) avoids triangle latency but breaks transparency.</li>
            <li><strong>TCP Impact:</strong> <span className="warn-note">TCP mistakes wireless BER and handover losses for congestion</span> and halves <code>cwnd</code>.</li>
          </ul>
        </div>
      </div>

      {/* Fig 7.1 Hidden Terminal / RTS-CTS & Mobility Routing */}
      <div className="figure-band ed-block">
        <div className="fig-bar">
          <span className="fig-title">Fig 7.1 — Hidden Terminal / RTS-CTS &amp; Mobility Routing</span>
        </div>
        <div className="tabs-bar" role="tablist" aria-label="Wireless diagrams">
          <button type="button" role="tab" aria-selected={wlTab === "rts"} onClick={() => setWlTab("rts")}>
            Hidden Terminal &amp; RTS/CTS Sequence
          </button>
          <button type="button" role="tab" aria-selected={wlTab === "mob"} onClick={() => setWlTab("mob")}>
            Indirect vs Direct Mobility
          </button>
        </div>

        {wlTab === "rts" ? (
          <div className="svg-stage">
            <svg viewBox="0 0 720 148" style={{ minWidth: "560px" }} role="img" aria-label="802.11 Hidden Terminal and RTS/CTS">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <circle cx="152" cy="56" r="46" fill="var(--paper-2)" stroke="var(--link)" strokeDasharray="4,3" />
              <circle cx="296" cy="56" r="46" fill="var(--accent-tint)" stroke="var(--accent)" />
              <circle cx="440" cy="56" r="46" fill="var(--paper-2)" stroke="var(--series-1)" strokeDasharray="4,3" />
              <text x="128" y="60" fill="var(--ink)" fontSize="12" fontWeight="700">A</text>
              <text x="296" y="60" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">B (AP)</text>
              <text x="464" y="60" textAnchor="end" fill="var(--ink)" fontSize="12" fontWeight="700">C</text>
              <text x="524" y="34" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">1. DIFS → A sends RTS</text>
              <text x="524" y="54" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">2. B broadcasts CTS (NAV)</text>
              <text x="524" y="74" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">3. C defers · A sends DATA</text>
              <text x="524" y="94" fill="var(--series-1)" fontSize="10.5" fontFamily="var(--font-mono)">4. SIFS → B sends ACK</text>
              <line x1="24" y1="116" x2="696" y2="116" stroke="var(--rule)" strokeWidth="0.8" />
              <text x="24" y="134" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                A &amp; C CANNOT HEAR EACH OTHER → CTS HEARD BY ALL RESOLVES COLLISIONS AT B
              </text>
            </svg>
          </div>
        ) : (
          <div>
            <div className="fig-controls" style={{ marginBottom: "8px" }}>
              <select aria-label="Mobility mode" value={mobMode} onChange={(e) => setMobMode(e.target.value as "indirect" | "direct")}>
                <option value="indirect">Indirect Routing (Triangle + GTP Tunnel)</option>
                <option value="direct">Direct Routing (COA Lookup)</option>
              </select>
            </div>
            <div className="svg-stage">
              <svg viewBox="0 0 680 128" style={{ minWidth: "540px" }} role="img" aria-label="Indirect vs Direct Mobility Routing">
                <rect width="100%" height="100%" fill="var(--paper)" />
                {ind ? (
                  <>
                    <path d="M 164 68 L 240 68 Q 248 68 248 60 L 248 40 Q 248 32 256 32 L 284 32" fill="none" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
                    <path d="M 396 32 L 424 32 Q 432 32 432 40 L 432 60 Q 432 68 440 68 L 512 68" fill="none" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="5,4" markerEnd="url(#arr-a)" />
                  </>
                ) : (
                  <>
                    <line x1="164" y1="68" x2="512" y2="68" stroke="var(--series-1)" strokeWidth="1.6" markerEnd="url(#arr-s1)" />
                    <rect x="292" y="48" width="96" height="12" rx="2" fill="var(--paper)" />
                    <text x="340" y="57" textAnchor="middle" fill="var(--series-1)" fontSize="9" fontFamily="var(--font-mono)">DIRECT TO COA</text>
                  </>
                )}
                <rect x="36" y="48" width="128" height="40" rx="6" fill="var(--paper)" stroke="var(--ink)" />
                <text x="100" y="66" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">Correspondent</text>
                <text x="100" y="80" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">sender</text>

                <rect x="276" y="12" width="128" height="40" rx="6" fill={ind ? "var(--accent-tint)" : "var(--paper)"} stroke={ind ? "var(--accent)" : "var(--ink)"} />
                <text x="340" y="30" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">Home Net</text>
                <text x="340" y="44" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">HSS / P-GW</text>

                <rect x="516" y="48" width="128" height="40" rx="6" fill={!ind ? "var(--accent-tint)" : "var(--paper)"} stroke={!ind ? "var(--accent)" : "var(--ink)"} />
                <text x="580" y="66" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">Visited Net</text>
                <text x="580" y="80" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">S-GW / Mobile</text>

                <line x1="24" y1="100" x2="656" y2="100" stroke="var(--rule)" strokeWidth="0.8" />
                <text x="24" y="118" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                  {ind
                    ? "INDIRECT (TRIANGLE): TRANSPARENT TO CORRESPONDENT · GTP TUNNEL HOME → VISITED"
                    : "DIRECT: QUERIES HOME FOR CARE-OF-ADDRESS (NON-TRANSPARENT, OPTIMAL PATH)"}
                </text>
              </svg>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
