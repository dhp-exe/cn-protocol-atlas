export function ProtocolMatrix() {
  return (
    <section className="ch-band" id="matrix" aria-labelledby="h-matrix">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num" style={{ color: "var(--ink)" }}>M</span>
          <h2 id="h-matrix">Protocol &amp; Port Matrix</h2>
        </div>
        <span className="ch-index">Layers · Transport · Ports · Critical Mechanics</span>
      </div>
      <div className="table-wrapper ed-block" tabIndex={0} role="region" aria-labelledby="cap-matrix">
        <table>
          <caption id="cap-matrix">Protocol Reference Matrix</caption>
          <thead>
            <tr>
              <th>Protocol</th>
              <th>Layer</th>
              <th>Underneath / Port</th>
              <th>Core Mechanics</th>
            </tr>
          </thead>
          <tbody>
            <tr><th>HTTP/1.1</th><td data-label="Layer">Application</td><td data-label="Port">TCP <code>80</code></td><td data-label="Mechanics">Persistent, stateless, pull; <code>200/301/304/404</code></td></tr>
            <tr><th>HTTPS / TLS 1.3</th><td data-label="Layer">App (over TCP)</td><td data-label="Port">TCP <code>443</code></td><td data-label="Mechanics">1-RTT DH, 4 keys, seq# + type in MAC</td></tr>
            <tr><th>HTTP/2</th><td data-label="Layer">Application</td><td data-label="Port">TCP <code>80/443</code></td><td data-label="Mechanics">Framed interleaving + push; TCP loss stalls all streams</td></tr>
            <tr><th>HTTP/3 / QUIC</th><td data-label="Layer">Application</td><td data-label="Port">UDP <code>443</code></td><td data-label="Mechanics">1-RTT setup, per-stream RDT/crypto, shared CC</td></tr>
            <tr><th>SMTP / IMAP</th><td data-label="Layer">Application</td><td data-label="Port">TCP <code>25</code> / TCP <code>143</code></td><td data-label="Mechanics">SMTP = push 7-bit ASCII; IMAP = pull + folders</td></tr>
            <tr><th>DNS</th><td data-label="Layer">Application</td><td data-label="Port">UDP <code>53</code></td><td data-label="Mechanics">13 roots; <code>A</code>, <code>NS</code>, <code>CNAME</code>, <code>MX</code>; TTL caching</td></tr>
            <tr><th>DHCP</th><td data-label="Layer">Application</td><td data-label="Port">UDP <code>67</code> (Srv) / <code>68</code> (Cli)</td><td data-label="Mechanics">DORA broadcast; assigns IP, mask, router, DNS</td></tr>
            <tr><th>OSPF</th><td data-label="Layer">Network (Control)</td><td data-label="Port"><strong>IP Protocol <code>89</code></strong></td><td data-label="Mechanics">Intra-AS LS (Dijkstra), Area 0, ABR/ASBR</td></tr>
            <tr><th>BGP</th><td data-label="Layer">Network (Control)</td><td data-label="Port"><strong>TCP <code>179</code></strong></td><td data-label="Mechanics">Inter-AS Path-Vector; Local Pref &gt; AS-PATH &gt; Hot Potato</td></tr>
            <tr><th>ICMP</th><td data-label="Layer">Network</td><td data-label="Port">Inside IP</td><td data-label="Mechanics">Ping <code>8/0</code> &amp; <code>0/0</code> · Traceroute <code>11/0</code> &amp; <code>3/3</code></td></tr>
            <tr><th>OpenFlow / NETCONF</th><td data-label="Layer">SDN / Mgmt</td><td data-label="Port">TCP / TLS (XML)</td><td data-label="Mechanics">OpenFlow Match+Action · NETCONF/YANG atomic commit</td></tr>
            <tr><th>ARP</th><td data-label="Layer">Link / L2.5</td><td data-label="Port">EtherType <code>0x0806</code></td><td data-label="Mechanics">Same subnet only; broadcast query, unicast reply</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
