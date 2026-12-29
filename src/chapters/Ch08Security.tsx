import { useState } from "react";
import { FormulaUnit } from "../components/FormulaUnit";
import { SlideFigure } from "../components/SlideFigure";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface Ch08Props {
  onZoom: (d: SlideDiagramMeta) => void;
}

export function Ch08Security({ onZoom }: Ch08Props) {
  const [rsaMode, setRsaMode] = useState<"conf" | "sig">("conf");
  const [pktMode, setPktMode] = useState<"pgp" | "tls" | "ipsec">("pgp");
  const conf = rsaMode === "conf";

  return (
    <section className="ch-band is-basic" id="ch08" aria-labelledby="h-ch08">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num">08</span>
          <h2 id="h-ch08">Network Security</h2>
          <span className="layer-depth-pill">Cross-Layer · Crypto &amp; Defense</span>
        </div>
        <span className="ch-index">AES vs RSA · Hash/HMAC · Signatures · CA · Nonce R · PGP · TLS 1.3 · IPsec · Firewalls/IDS</span>
      </div>

      {/* TLS 1.3 1-RTT Handshake + Layer Security */}
      <div className="ed-grid-2-eq ed-block">
        <div className="ed-col">
          <h3 className="eyebrow">TLS 1.3 1-RTT Handshake</h3>
          <SlideFigure diagramId="ch08-tls13-handshake" onZoom={onZoom} maxHeight={390} />
        </div>
        <div className="ed-col">
          <h3 className="eyebrow">Layer Security: PGP, TLS 1.3, IPsec, 5G</h3>
          <ul className="ed-list">
            <li><strong>PGP (Email):</strong> Uses 3 keys at sender: <i>K<sub>A</sub><sup>&minus;</sup></i> (sign), <i>K<sub>S</sub></i> (encrypt msg+sig), <i>K<sub>B</sub><sup>+</sup></i> (encrypt <i>K<sub>S</sub></i>).</li>
            <li><strong>TLS 1.3 (<code>443</code>):</strong> 1-RTT DH handshake + CA cert → KDF derives <strong>4 keys</strong> (<i>K<sub>c</sub>, M<sub>c</sub>, K<sub>s</sub>, M<sub>s</sub></i>). Seq# + record type in MAC defeat replay &amp; truncation.</li>
            <li>
              <strong>IPsec:</strong> Connection-oriented <strong>SA</strong> (SPI). <span className="warn-note"><strong>AH</strong> = auth/integrity only (NO encryption)</span>; <strong>ESP</strong> adds confidentiality. <strong>Tunnel</strong> wraps entire original IP inside new IP header; <strong>Transport</strong> protects payload only. <strong>SPD</strong>=&quot;what&quot;, <strong>SAD</strong>=&quot;how&quot;, <strong>IKE</strong> automates SAs.
            </li>
            <li><strong>WiFi / 4G / 5G:</strong> WPA3/802.11i uses EAP/RADIUS + nonces → AES. <strong>5G encrypts IMSI</strong> via public-key crypto (4G sent cleartext).</li>
          </ul>
        </div>
      </div>

      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <h3 className="eyebrow">Crypto, Integrity &amp; Endpoint Auth</h3>
          <ul className="ed-list">
            <li><strong>4 Goals:</strong> Confidentiality, Authentication, Message Integrity, Access &amp; Availability.</li>
            <li><strong>Symmetric:</strong> DES (56b, broken), 3DES, <strong>AES</strong> (128b block; 128/192/256b keys). Fast; needs key distribution.</li>
            <li>
              <strong>Hash, HMAC &amp; Signatures:</strong> SHA-256 + secret <i>s</i> = HMAC. Signature = <strong>signer&apos;s PRIVATE key</strong> <i>K<sub>B</sub><sup>&minus;</sup></i>(<i>H</i>(<i>m</i>)) (non-repudiable).
            </li>
            <li>
              <strong>Endpoint Auth &amp; CA:</strong> Encrypted static passwords fail replay attacks → solved by <span className="warn-note">Nonce <i>R</i></span>. CA certs (<i>K<sub>CA</sub><sup>&minus;</sup></i>) defeat MITM.
            </li>
          </ul>
          <FormulaUnit
            label="RSA Asymmetric Cryptography"
            equation={
              <>
                <i>ed</i> <span className="fn">mod</span> (<i>p</i>&minus;1)(<i>q</i>&minus;1) = 1 &nbsp;&nbsp;|&nbsp;&nbsp; <i>c</i> = <i>m</i><sup><i>e</i></sup> <span className="fn">mod</span> <i>n</i> &nbsp;&nbsp;|&nbsp;&nbsp; <i>m</i> = <i>c</i><sup><i>d</i></sup> <span className="fn">mod</span> <i>n</i>
              </>
            }
            params={[
              { symbol: "n = pq", meaning: <>Product of two large primes <i>p</i>, <i>q</i></> },
              { symbol: "(n, e), (n, d)", meaning: "Public encryption key and private key" },
              { symbol: "m, c", meaning: "Plaintext integer and ciphertext integer" },
            ]}
          />
        </div>

        <div className="ed-col ed-block">
          <h3 className="eyebrow">Operational Security: Firewalls &amp; IDS</h3>
          <ul className="ed-list">
            <li>
              <strong>Stateless Packet Filter:</strong> Per-packet ACL (src/dst IP, port, proto, flags). Dropping inbound <code>ACK=0</code> blocks external SYNs, <span className="warn-note">but admits bogus inbound <code>ACK=1</code> packets</span>.
            </li>
            <li><strong>Stateful Firewall:</strong> Tracks TCP connection state table (<code>SYN</code>/<code>FIN</code>/timeout) to drop stray <code>ACK=1</code> segments.</li>
            <li><strong>Application Gateway:</strong> Inspects L7 payload &amp; relays sessions (proxy).</li>
            <li><strong>IDS:</strong> Deep Packet Inspection (DPI) vs attack signatures + cross-packet correlation (port scans, mapping, DoS).</li>
          </ul>
        </div>
      </div>

      <div className="ed-grid-2">
        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 8.1 — RSA Key-Role Flow</span>
            <div className="fig-controls">
              <select aria-label="RSA operation" value={rsaMode} onChange={(e) => setRsaMode(e.target.value as "conf" | "sig")}>
                <option value="conf">Confidentiality (Alice → Bob)</option>
                <option value="sig">Digital Signature (Bob signs)</option>
              </select>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 620 96" style={{ minWidth: "500px" }} role="img" aria-label="RSA Public and Private Key Roles">
              <rect width="100%" height="100%" fill="var(--paper)" />
              <line x1="140" y1="48" x2="196" y2="48" stroke="var(--muted)" strokeWidth="1.2" markerEnd="url(#arr-m)" />
              <line x1="424" y1="48" x2="480" y2="48" stroke="var(--accent)" strokeWidth="1.4" markerEnd="url(#arr-a)" />
              <rect x="20" y="26" width="120" height="44" rx="6" fill="var(--paper)" stroke="var(--ink)" />
              <text x="80" y="44" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">{conf ? "Alice" : "Bob"}</text>
              <text x="80" y="58" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">{conf ? "sender" : "signer"}</text>

              <rect x="200" y="26" width="224" height="44" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" strokeWidth="1.2" />
              <text x="312" y="44" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">{conf ? "Encrypt w/ K_B+" : "Sign H(m) w/ K_B−"}</text>
              <text x="312" y="58" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">{conf ? "Bob's PUBLIC key" : "Bob's PRIVATE key"}</text>

              <rect x="484" y="26" width="120" height="44" rx="6" fill="var(--paper)" stroke="var(--ink)" />
              <text x="544" y="44" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600">{conf ? "Bob" : "Verifier"}</text>
              <text x="544" y="58" textAnchor="middle" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">{conf ? "decrypts w/ K_B−" : "checks w/ K_B+"}</text>
            </svg>
          </div>
          <div className="fig-telemetry">
            {conf
              ? "Confidentiality: Encrypt with recipient's PUBLIC key K_B+; only Bob decrypts with PRIVATE key K_B−."
              : "Signature: Sign digest with signer's PRIVATE key K_B−; anyone verifies (non-repudiable) with PUBLIC key K_B+."}
          </div>
        </div>

        <div className="ed-col ed-block">
          <div className="fig-bar">
            <span className="fig-title">Fig 8.2 — Cryptographic Encapsulation</span>
            <div className="fig-controls">
              <select aria-label="Security protocol" value={pktMode} onChange={(e) => setPktMode(e.target.value as "pgp" | "tls" | "ipsec")}>
                <option value="pgp">PGP Secure Email (3 Keys)</option>
                <option value="tls">TLS Record (4 Keys + Seq#)</option>
                <option value="ipsec">IPsec ESP Tunnel Mode</option>
              </select>
            </div>
          </div>
          <div className="svg-stage">
            <svg viewBox="0 0 620 84" style={{ minWidth: "500px" }} role="img" aria-label="Security Protocol Encapsulation">
              <rect width="100%" height="100%" fill="var(--paper)" />
              {pktMode === "pgp" && (
                <>
                  <rect x="16" y="20" width="188" height="44" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" />
                  <text x="110" y="46" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">K_B+( K_S )</text>
                  <rect x="208" y="20" width="396" height="44" rx="4" fill="var(--paper-2)" stroke="var(--ink)" />
                  <text x="406" y="46" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">K_S( m + K_A−(H(m)) )</text>
                </>
              )}
              {pktMode === "tls" && (
                <>
                  <rect x="16" y="20" width="588" height="44" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" />
                  <text x="310" y="46" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                    Enc(K_c/K_s): [ Len | Type (data/close) | Data | HMAC(M_c/M_s, seq# + hdr + data) ]
                  </text>
                </>
              )}
              {pktMode === "ipsec" && (
                <>
                  <rect x="16" y="20" width="100" height="44" rx="4" fill="var(--paper)" stroke="var(--ink)" />
                  <text x="66" y="46" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="var(--font-mono)">New IP</text>
                  <rect x="116" y="20" width="104" height="44" rx="4" fill="var(--paper-2)" stroke="var(--link)" />
                  <text x="168" y="46" textAnchor="middle" fill="var(--link)" fontSize="10.5" fontFamily="var(--font-mono)">ESP Hdr</text>
                  <rect x="220" y="20" width="280" height="44" rx="4" fill="var(--accent-tint)" stroke="var(--accent)" />
                  <text x="360" y="46" textAnchor="middle" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700">Enc(Orig IP + Payload + Trlr)</text>
                  <rect x="500" y="20" width="104" height="44" rx="4" fill="var(--paper-2)" stroke="var(--series-1)" />
                  <text x="552" y="46" textAnchor="middle" fill="var(--series-1)" fontSize="10.5" fontFamily="var(--font-mono)">ESP Auth</text>
                </>
              )}
            </svg>
          </div>
          <div className="fig-telemetry">
            {pktMode === "pgp"
              ? "PGP uses 3 keys at sender: K_A− (sign), K_S (bulk encrypt), K_B+ (encrypt session key)."
              : pktMode === "tls"
              ? "TLS 1.3 derives 4 keys (K_c, M_c, K_s, M_s); seq# prevents replay, Type prevents truncation."
              : "ESP Tunnel Mode encrypts the entire original IP datagram inside a new IP header (AH does not encrypt)."}
          </div>
        </div>
      </div>
    </section>
  );
}
