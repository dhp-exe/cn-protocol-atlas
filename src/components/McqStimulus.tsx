import type { McqStimulusMeta, McqSvgId } from "../data/mcqBank";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface McqStimulusProps {
  stimulus: McqStimulusMeta;
  onZoom: (d: SlideDiagramMeta) => void;
}

function ExamSvg({ svgId, alt }: { svgId: McqSvgId; alt: string }) {
  switch (svgId) {
    case "ch02-http-trace":
      return (
        <svg viewBox="0 0 440 162" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <line x1="72" y1="26" x2="72" y2="148" stroke="var(--ink)" strokeWidth="1.5" />
          <line x1="340" y1="26" x2="340" y2="148" stroke="var(--ink)" strokeWidth="1.5" />
          <text x="72" y="17" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Client</text>
          <text x="340" y="17" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Server</text>

          <line x1="72" y1="34" x2="334" y2="46" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
          <rect x="178" y="25" width="56" height="11" rx="2" fill="var(--paper)" />
          <text x="206" y="33.5" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)">TCP SYN</text>
          <line x1="340" y1="48" x2="78" y2="60" stroke="var(--link)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-l)" />
          <rect x="178" y="48" width="56" height="11" rx="2" fill="var(--paper)" />
          <text x="206" y="56.5" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">SYN-ACK</text>

          <line x1="72" y1="68" x2="334" y2="80" stroke="var(--ink)" strokeWidth="1.3" markerEnd="url(#arr-m)" />
          <rect x="158" y="61" width="96" height="11" rx="2" fill="var(--paper)" />
          <text x="206" y="69.5" textAnchor="middle" fill="var(--ink)" fontSize="9" fontFamily="var(--font-mono)">GET /index.html</text>
          <line x1="340" y1="82" x2="78" y2="94" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
          <rect x="162" y="82" width="88" height="12" rx="2" fill="var(--paper)" />
          <text x="206" y="91" textAnchor="middle" fill="var(--accent)" fontSize="8.5" fontFamily="var(--font-mono)">200 OK (HTML)</text>

          <line x1="72" y1="104" x2="334" y2="114" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <line x1="72" y1="112" x2="334" y2="122" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <line x1="72" y1="120" x2="334" y2="130" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <rect x="154" y="97" width="104" height="11" rx="2" fill="var(--paper)" />
          <text x="206" y="105.5" textAnchor="middle" fill="var(--ink)" fontSize="8.5" fontFamily="var(--font-mono)">GET img1, img2, img3</text>

          <line x1="340" y1="132" x2="78" y2="144" stroke="var(--series-1)" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
          <text x="206" y="148" textAnchor="middle" fill="var(--series-1)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">img1 + img2 + img3</text>
          <text x="392" y="92" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">RTT = 20 ms</text>
        </svg>
      );

    case "ch02-dns-arrows":
      return (
        <svg viewBox="0 0 460 156" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          {[
            { x: 52, y: 122, t: "Host" },
            { x: 186, y: 122, t: "Local DNS" },
            { x: 386, y: 30, t: "Root DNS" },
            { x: 386, y: 78, t: ".edu TLD" },
            { x: 386, y: 126, t: "umass Auth" },
          ].map((n) => (
            <g key={n.t}>
              <rect x={n.x - 42} y={n.y - 16} width="84" height="28" rx="4" fill="var(--paper-2)" stroke="var(--ink)" />
              <text x={n.x} y={n.y + 2} textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="700">{n.t}</text>
            </g>
          ))}
          {/* 1 & 8 */}
          <line x1="94" y1="114" x2="142" y2="114" stroke="var(--link)" strokeWidth="1.3" markerEnd="url(#arr-l)" />
          <text x="118" y="108" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">1</text>
          <line x1="142" y1="128" x2="96" y2="128" stroke="var(--series-1)" strokeWidth="1.3" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
          <text x="118" y="142" textAnchor="middle" fill="var(--series-1)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">8</text>

          {/* 2 & 3 Root */}
          <line x1="214" y1="104" x2="342" y2="26" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <rect x="260" y="45" width="12" height="12" rx="2" fill="var(--paper)" />
          <text x="266" y="54" textAnchor="middle" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">2</text>
          <line x1="344" y1="36" x2="226" y2="108" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="4,3" markerEnd="url(#arr-a)" />
          <rect x="292" y="65" width="14" height="12" rx="2" fill="var(--paper)" />
          <text x="299" y="74" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">3</text>

          {/* 4 & 5 TLD */}
          <line x1="228" y1="112" x2="342" y2="74" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <rect x="278" y="79" width="12" height="12" rx="2" fill="var(--paper)" />
          <text x="284" y="88" textAnchor="middle" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">4</text>
          <line x1="344" y1="84" x2="230" y2="120" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4,3" markerEnd="url(#arr-m)" />
          <rect x="290" y="99" width="14" height="12" rx="2" fill="var(--paper)" />
          <text x="297" y="108" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">5</text>

          {/* 6 & 7 Auth */}
          <line x1="228" y1="124" x2="342" y2="124" stroke="var(--ink)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
          <text x="286" y="120" textAnchor="middle" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">6</text>
          <line x1="344" y1="134" x2="230" y2="134" stroke="var(--series-1)" strokeWidth="1.2" strokeDasharray="4,3" markerEnd="url(#arr-s1)" />
          <text x="286" y="147" textAnchor="middle" fill="var(--series-1)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">7</text>
        </svg>
      );

    case "ch03-cwnd-sawtooth": {
      const pts: [number, number][] = [
        [1, 1], [2, 2], [3, 4], [4, 8], [5, 9], [6, 10], [7, 11], [8, 12],
        [9, 6], [10, 7], [11, 8], [12, 9], [13, 10], [14, 1],
      ];
      const px = (r: number) => 44 + ((r - 1) / 13) * 384;
      const py = (c: number) => 128 - (c / 14) * 104;
      return (
        <svg viewBox="0 0 456 154" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <line x1="44" y1="16" x2="44" y2="128" stroke="var(--ink)" strokeWidth="1.2" />
          <line x1="44" y1="128" x2="438" y2="128" stroke="var(--ink)" strokeWidth="1.2" />
          {[4, 8, 12].map((v) => (
            <g key={v}>
              <line x1="40" y1={py(v)} x2="438" y2={py(v)} stroke="var(--rule)" strokeDasharray="3,3" />
              <text x="36" y={py(v) + 3} textAnchor="end" fill="var(--soft)" fontSize="9" fontFamily="var(--font-mono)">{v}</text>
            </g>
          ))}
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            points={pts.map(([r, c]) => `${px(r).toFixed(1)},${py(c).toFixed(1)}`).join(" ")}
          />
          {pts.map(([r, c]) => (
            <g key={r}>
              <circle cx={px(r)} cy={py(c)} r="3.2" fill="var(--accent)" />
              <text x={px(r)} y="142" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">
                {r === 14 ? "13" : r}
              </text>
            </g>
          ))}
          <text x={px(8)} y={py(12) - 7} textAnchor="middle" fill="var(--ink)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">12</text>
          <text x={px(9)} y={py(6) + 12} textAnchor="middle" fill="var(--link)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">6</text>
          <text x={px(13)} y={py(10) - 7} textAnchor="middle" fill="var(--ink)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">10</text>
          <text x={px(14)} y={py(1) - 7} textAnchor="middle" fill="var(--accent)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">1</text>
          <text x="14" y="72" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)" transform="rotate(-90 14 72)">cwnd (MSS)</text>
        </svg>
      );
    }

    case "ch03-tcp-seqack":
      return (
        <svg viewBox="0 0 440 156" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <line x1="90" y1="24" x2="90" y2="144" stroke="var(--ink)" strokeWidth="1.6" />
          <line x1="350" y1="24" x2="350" y2="144" stroke="var(--ink)" strokeWidth="1.6" />
          <text x="90" y="15" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Host A</text>
          <text x="350" y="15" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">Host B</text>

          <line x1="90" y1="34" x2="344" y2="56" stroke="var(--link)" strokeWidth="1.4" markerEnd="url(#arr-l)" />
          <text x="220" y="39" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">Seq=92, 8 bytes of data</text>

          <line x1="90" y1="62" x2="344" y2="84" stroke="var(--link)" strokeWidth="1.4" markerEnd="url(#arr-l)" />
          <text x="220" y="67" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">Seq=100, 20 bytes of data</text>

          {/* Lost ACK=100 */}
          <line x1="350" y1="60" x2="224" y2="96" stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4,3" />
          <text x="206" y="100" fill="var(--accent)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700">✗ ACK=100 (lost)</text>

          {/* ACK=X */}
          <line x1="350" y1="92" x2="96" y2="132" stroke="var(--series-1)" strokeWidth="1.6" strokeDasharray="5,3" markerEnd="url(#arr-s1)" />
          <text x="222" y="126" textAnchor="middle" fill="var(--series-1)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700">ACK = X ?</text>
          <text x="48" y="138" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">before timeout</text>
        </svg>
      );

    case "ch04-subnet-unlabeled":
      return (
        <svg viewBox="0 0 440 162" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          {/* Triangle links */}
          <line x1="220" y1="54" x2="146" y2="110" stroke="var(--ink)" strokeWidth="2.2" />
          <line x1="220" y1="54" x2="294" y2="110" stroke="var(--ink)" strokeWidth="2.2" />
          <line x1="146" y1="110" x2="294" y2="110" stroke="var(--ink)" strokeWidth="2.2" />
          {/* LAN buses */}
          <line x1="220" y1="54" x2="220" y2="26" stroke="var(--link)" strokeWidth="2" />
          <line x1="158" y1="26" x2="282" y2="26" stroke="var(--link)" strokeWidth="3" />
          <line x1="146" y1="110" x2="108" y2="138" stroke="var(--link)" strokeWidth="2" />
          <line x1="48" y1="138" x2="160" y2="138" stroke="var(--link)" strokeWidth="3" />
          <line x1="294" y1="110" x2="332" y2="138" stroke="var(--link)" strokeWidth="2" />
          <line x1="280" y1="138" x2="392" y2="138" stroke="var(--link)" strokeWidth="3" />
          {/* Hosts */}
          {[174, 220, 266].map((x) => (
            <rect key={x} x={x - 10} y="8" width="20" height="12" rx="2" fill="var(--paper-2)" stroke="var(--ink)" />
          ))}
          {[68, 134, 306, 372].map((x) => (
            <rect key={x} x={x - 10} y="144" width="20" height="12" rx="2" fill="var(--paper-2)" stroke="var(--ink)" />
          ))}
          {/* 3 Routers */}
          {[
            [220, 54, "R1"],
            [146, 110, "R2"],
            [294, 110, "R3"],
          ].map(([cx, cy, lbl]) => (
            <g key={String(lbl)}>
              <circle cx={Number(cx)} cy={Number(cy)} r="14" fill="var(--paper)" stroke="var(--accent)" strokeWidth="1.6" />
              <text x={Number(cx)} y={Number(cy) + 4} textAnchor="middle" fill="var(--accent)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700">
                {lbl}
              </text>
            </g>
          ))}
        </svg>
      );

    case "ch04-hol-snapshot":
      return (
        <svg viewBox="0 0 460 132" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <text x="16" y={34 + i * 36} fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">In {i + 1}</text>
              <rect x="48" y={18 + i * 36} width="128" height="22" rx="2" fill="var(--paper-2)" stroke="var(--rule-solid)" />
              <line x1="176" y1={29 + i * 36} x2="210" y2={29 + i * 36} stroke="var(--ink)" strokeWidth="1.2" />
              <line x1="300" y1={29 + i * 36} x2="342" y2={29 + i * 36} stroke="var(--ink)" strokeWidth="1.2" />
              <rect x="342" y={18 + i * 36} width="96" height="22" rx="2" fill="var(--paper-2)" stroke="var(--rule-solid)" />
            </g>
          ))}
          <rect x="210" y="14" width="90" height="102" rx="2" fill="var(--paper)" stroke="var(--ink)" />
          <text x="255" y="68" textAnchor="middle" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">CROSSBAR</text>

          {/* Packets */}
          <rect x="122" y="21" width="48" height="16" rx="2" fill="var(--accent-tint)" stroke="var(--accent)" />
          <text x="146" y="32.5" textAnchor="middle" fill="var(--accent)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">P1→1</text>

          <rect x="122" y="57" width="48" height="16" rx="2" fill="var(--paper)" stroke="var(--link)" />
          <text x="146" y="68.5" textAnchor="middle" fill="var(--link)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">P2→2</text>

          <rect x="122" y="93" width="48" height="16" rx="2" fill="var(--accent-tint)" stroke="var(--accent)" />
          <text x="146" y="104.5" textAnchor="middle" fill="var(--accent)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">P3→1</text>

          <rect x="62" y="93" width="48" height="16" rx="2" fill="var(--paper)" stroke="var(--series-1)" />
          <text x="86" y="104.5" textAnchor="middle" fill="var(--series-1)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">P4→3</text>

          <text x="390" y="32.5" textAnchor="middle" fill="var(--accent)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">Out 1 (P1)</text>
          <text x="390" y="68.5" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">Out 2 (P2)</text>
          <text x="390" y="104.5" textAnchor="middle" fill="var(--series-1)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">Out 3 (IDLE)</text>
        </svg>
      );

    case "ch04-nat-checkpoints":
      return (
        <svg viewBox="0 0 460 124" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <rect x="12" y="20" width="94" height="62" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="59" y="45" textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="700">LAN Host</text>
          <text x="59" y="62" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)">10.0.0.1:3345</text>

          <rect x="166" y="14" width="136" height="94" rx="3" fill="var(--paper)" stroke="var(--ink)" />
          <text x="234" y="32" textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="700">NAT Router</text>
          <text x="234" y="46" textAnchor="middle" fill="var(--accent)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">WAN: 138.76.29.7</text>
          <rect x="174" y="56" width="120" height="42" rx="2" fill="var(--paper-2)" stroke="var(--rule-solid)" />
          <text x="234" y="72" textAnchor="middle" fill="var(--soft)" fontSize="8" fontFamily="var(--font-mono)">NAT TABLE</text>
          <text x="234" y="88" textAnchor="middle" fill="var(--ink)" fontSize="8.5" fontFamily="var(--font-mono)">:5001 ↔ 10.0.0.1:3345</text>

          <rect x="358" y="20" width="92" height="62" rx="3" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="404" y="45" textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="700">Web Server</text>
          <text x="404" y="62" textAnchor="middle" fill="var(--series-1)" fontSize="8.5" fontFamily="var(--font-mono)">128.119.40.186:80</text>

          <line x1="106" y1="48" x2="162" y2="48" stroke="var(--ink)" strokeWidth="1.4" markerEnd="url(#arr-m)" />
          <circle cx="136" cy="48" r="9" fill="var(--paper)" stroke="var(--link)" />
          <text x="136" y="51.5" textAnchor="middle" fill="var(--link)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">1</text>

          <line x1="302" y1="48" x2="354" y2="48" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arr-a)" />
          <circle cx="330" cy="48" r="9" fill="var(--accent-tint)" stroke="var(--accent)" />
          <text x="330" y="51.5" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">2</text>
        </svg>
      );

    case "ch05-dijkstra-graph": {
      const pos: Record<string, [number, number]> = {
        u: [44, 72],
        v: [148, 24],
        x: [148, 120],
        w: [272, 24],
        y: [272, 120],
        z: [376, 72],
      };
      const edges: [string, string, number][] = [
        ["u", "v", 2], ["u", "x", 1], ["u", "w", 5], ["v", "x", 2], ["v", "w", 3],
        ["x", "w", 3], ["x", "y", 1], ["w", "y", 1], ["w", "z", 5], ["y", "z", 2],
      ];
      return (
        <svg viewBox="0 0 420 146" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          {edges.map(([a, b, c]) => {
            const [x1, y1] = pos[a];
            const [x2, y2] = pos[b];
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            return (
              <g key={`${a}-${b}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--rule-solid)" strokeWidth="1.5" />
                <rect x={mx - 8} y={my - 8} width="16" height="14" rx="2" fill="var(--paper)" />
                <text x={mx} y={my + 3} textAnchor="middle" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">{c}</text>
              </g>
            );
          })}
          {Object.entries(pos).map(([k, [x, y]]) => (
            <g key={k}>
              <circle cx={x} cy={y} r="15" fill={k === "u" ? "var(--accent-tint)" : "var(--paper-2)"} stroke={k === "u" ? "var(--accent)" : "var(--ink)"} strokeWidth="1.3" />
              <text x={x} y={y + 4} textAnchor="middle" fill={k === "u" ? "var(--accent)" : "var(--ink)"} fontSize="11.5" fontWeight="700">{k}</text>
            </g>
          ))}
        </svg>
      );
    }

    case "ch05-dv-triangle":
      return (
        <svg viewBox="0 0 420 132" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <line x1="68" y1="48" x2="210" y2="48" stroke="var(--accent)" strokeWidth="1.8" />
          <rect x="106" y="39" width="66" height="16" rx="2" fill="var(--paper)" />
          <text x="139" y="50" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">4 → 60</text>
          <line x1="210" y1="48" x2="352" y2="48" stroke="var(--ink)" strokeWidth="1.4" />
          <rect x="264" y="39" width="34" height="16" rx="2" fill="var(--paper)" />
          <text x="281" y="50" textAnchor="middle" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700">1</text>
          <path d="M 68 64 L 68 96 Q 68 104 76 104 L 344 104 Q 352 104 352 96 L 352 64" fill="none" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4,3" />
          <rect x="190" y="96" width="40" height="16" rx="2" fill="var(--paper)" />
          <text x="210" y="107" textAnchor="middle" fill="var(--soft)" fontSize="9.5" fontFamily="var(--font-mono)">50</text>
          {[
            [68, "x", false],
            [210, "y", true],
            [352, "z", false],
          ].map(([cx, lbl, hl]) => (
            <g key={String(lbl)}>
              <circle cx={Number(cx)} cy="48" r="17" fill="var(--paper)" />
              <circle cx={Number(cx)} cy="48" r="17" fill={hl ? "var(--accent-tint)" : "var(--paper-2)"} stroke={hl ? "var(--accent)" : "var(--ink)"} strokeWidth="1.3" />
              <text x={Number(cx)} y="52" textAnchor="middle" fill={hl ? "var(--accent)" : "var(--ink)"} fontSize="11.5" fontWeight="700">{lbl}</text>
            </g>
          ))}
          <text x="210" y="18" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
            Initial: Dy(x)=4, Dz(x)=5 (via y)
          </text>
        </svg>
      );

    case "ch05-bgp-hotpotato":
      return (
        <svg viewBox="0 0 440 128" role="img" aria-label={alt}>
          <rect width="100%" height="100%" fill="var(--paper)" />
          <rect x="16" y="12" width="236" height="104" rx="6" fill="var(--paper)" stroke="var(--rule-solid)" strokeDasharray="4,3" />
          <text x="28" y="27" fill="var(--soft)" fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="700">AS2 (OSPF)</text>
          <path d="M 86 64 L 130 64 Q 138 64 138 56 L 138 44 Q 138 36 146 36 L 182 36" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
          <path d="M 86 64 L 130 64 Q 138 64 138 72 L 138 86 Q 138 94 146 94 L 182 94" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
          <rect x="148" y="27" width="30" height="12" rx="2" fill="var(--paper)" />
          <text x="163" y="36" textAnchor="middle" fill="var(--link)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">201</text>
          <rect x="148" y="85" width="30" height="12" rx="2" fill="var(--paper)" />
          <text x="163" y="94" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700">263</text>
          <rect x="34" y="46" width="52" height="36" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" />
          <text x="60" y="68" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="700">2d</text>
          <rect x="184" y="18" width="52" height="34" rx="4" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="210" y="39" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">2a</text>
          <rect x="184" y="76" width="52" height="34" rx="4" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="210" y="97" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">2c</text>

          <line x1="236" y1="36" x2="316" y2="64" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4,3" />
          <line x1="236" y1="94" x2="316" y2="64" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4,3" />
          <rect x="316" y="42" width="106" height="44" rx="4" fill="var(--paper-2)" stroke="var(--ink)" />
          <text x="369" y="62" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontWeight="700">Prefix x</text>
          <text x="369" y="76" textAnchor="middle" fill="var(--soft)" fontSize="8.5" fontFamily="var(--font-mono)">Tie: LP &amp; AS-PATH</text>
        </svg>
      );
  }
}

export function McqStimulus({ stimulus, onZoom }: McqStimulusProps) {
  return (
    <figure className="mcq-stimulus">
      {stimulus.kind === "image" && stimulus.src ? (
        <button
          type="button"
          className="slide-fig-btn"
          onClick={() =>
            onZoom({
              id: stimulus.src ?? "mcq-img",
              src: stimulus.src!,
              title: stimulus.caption,
              source: "",
              caption: stimulus.alt,
            })
          }
          aria-label={`Zoom figure: ${stimulus.caption}`}
        >
          <img
            src={stimulus.src}
            alt={stimulus.alt}
            loading="lazy"
            decoding="async"
            className="slide-fig-img is-adaptive"
            style={{ maxHeight: "220px" }}
          />
        </button>
      ) : stimulus.svgId ? (
        <div className="mcq-svg-box">
          <ExamSvg svgId={stimulus.svgId} alt={stimulus.alt} />
        </div>
      ) : null}
      <figcaption className="mcq-stimulus-cap">{stimulus.caption}</figcaption>
    </figure>
  );
}
