import { FormulaUnit, Frac } from "../components/FormulaUnit";

export function FormulaIndex() {
  return (
    <section className="ch-band" id="formulas" aria-labelledby="h-formulas">
      <div className="ch-head">
        <div className="ch-head-left">
          <span className="ch-num" style={{ color: "var(--ink)" }}>F</span>
          <h2 id="h-formulas">Formula Index</h2>
        </div>
        <span className="ch-index">Delay · Utilization · Throughput · Buffers · Fragmentation · Multiple Access · RSA</span>
      </div>
      <div className="cmp-2col ed-block">
        <div className="cmp-col">
          <FormulaUnit
            label="HTTP Non-Persistent Delay"
            equation={<><i>T</i> = <i>N</i> &middot; <span className="op">(</span>2<span className="fn">RTT</span> + <Frac num={<i>L</i>} den={<i>R</i>} /><span className="op">)</span></>}
            params={[
              { symbol: "N", meaning: "Number of serial HTTP objects" },
              { symbol: "RTT", meaning: "Round-Trip Time", mono: true },
              { symbol: "L, R", meaning: "Object size (bits) and link rate (bps)" },
            ]}
          />
          <FormulaUnit
            label="Stop-and-Wait vs Pipelining Utilization"
            equation={<><i>U</i> = <Frac num={<><i>N</i> &middot; (<i>L</i> / <i>R</i>)</>} den={<><span className="fn">RTT</span> + <i>L</i> / <i>R</i></>} /></>}
            params={[
              { symbol: "N", meaning: <>Pipelined packets in flight (<i>N</i> = 1 Stop-Wait)</> },
              { symbol: "L / R", meaning: "Packet transmission time (bits / bps)" },
              { symbol: "RTT", meaning: "Round-Trip Time", mono: true },
            ]}
          />
          <FormulaUnit
            label="TCP Average Throughput & Mathis"
            equation={<><i>T</i><sub>avg</sub> = <Frac num="3" den="4" /><Frac num={<i>W</i>} den={<span className="fn">RTT</span>} /> &nbsp;&nbsp;|&nbsp;&nbsp; <i>T</i><sub>Mathis</sub> = <Frac num={<>1.22 &middot; <span className="fn">MSS</span></>} den={<><span className="fn">RTT</span> &middot; &radic;<i>L</i></>} /></>}
            params={[
              { symbol: "W", meaning: "Peak window at packet loss (bytes)" },
              { symbol: "MSS, L", meaning: "Max segment size (bytes), loss probability", mono: true },
            ]}
          />
          <FormulaUnit
            label="Router Buffer Sizing & WFQ"
            equation={<><i>B</i> = <Frac num={<><span className="fn">RTT</span> &middot; <i>C</i></>} den={<>&radic;<i>N</i></>} /> &nbsp;&nbsp;|&nbsp;&nbsp; Share<sub><i>i</i></sub> = <Frac num={<><i>w</i><sub><i>i</i></sub></>} den={<>&Sigma;<i>w</i><sub><i>j</i></sub></>} /></>}
            params={[
              { symbol: "C, N", meaning: "Link capacity (bps), independent TCP flows" },
              { symbol: <>w<sub>i</sub></>, meaning: <>WFQ scheduling weight of class <i>i</i></> },
            ]}
          />
        </div>
        <div className="cmp-col">
          <FormulaUnit
            label="Client–Server vs P2P Distribution"
            equation={<><i>D</i><sub>P2P</sub> &ge; <span className="fn">max</span><span className="op">{`{`}</span><Frac num={<i>F</i>} den={<><i>u</i><sub>s</sub></>} />, <Frac num={<i>F</i>} den={<><i>d</i><sub>min</sub></>} />, <Frac num={<><i>N</i><i>F</i></>} den={<><i>u</i><sub>s</sub> + &Sigma;<i>u</i><sub><i>i</i></sub></>} /><span className="op">{`}`}</span></>}
            params={[
              { symbol: "F, N", meaning: "File size (bits), number of peers" },
              { symbol: <>u<sub>s</sub>, u<sub>i</sub>, d<sub>min</sub></>, meaning: "Server upload, peer upload, min peer download" },
            ]}
          />
          <FormulaUnit
            label="Selective Repeat Window & TCP Timeout"
            equation={<><i>N</i><sub>SR</sub> &le; 2<sup><i>k</i>&minus;1</sup> &nbsp;&nbsp;|&nbsp;&nbsp; <i>Timeout</i> = <i>Est</i> + 4 &middot; <i>Dev</i></>}
            params={[
              { symbol: "k", meaning: "Sequence number width (bits)" },
              { symbol: "Est, Dev", meaning: <>EWMA RTT (&alpha;=0.125) and deviation (&beta;=0.25)</> },
            ]}
          />
          <FormulaUnit
            label="IPv4 Fragmentation"
            equation={<><span className="fn">MaxData</span> = <span className="op">&lfloor;</span><Frac num={<><span className="fn">MTU</span> &minus; 20</>} den="8" /><span className="op">&rfloor;</span> &times; 8 &nbsp;&nbsp;|&nbsp;&nbsp; <span className="fn">Offset</span> = <Frac num={<><i>b</i><sub>start</sub></>} den="8" /></>}
            params={[
              { symbol: "MTU", meaning: "Link Maximum Transmission Unit (bytes)", mono: true },
              { symbol: <>b<sub>start</sub></>, meaning: "First payload byte index (multiple of 8)" },
            ]}
          />
          <FormulaUnit
            label="Multiple Access & RSA"
            equation={<><i>S</i><sub>slot</sub> = <Frac num="1" den={<i>e</i>} /> &nbsp;|&nbsp; &eta; = <Frac num="1" den={<>1 + 5<i>t</i><sub>prop</sub>/<i>t</i><sub>trans</sub></>} /> &nbsp;|&nbsp; <i>ed</i> <span className="fn">mod</span> <i>z</i> = 1</>}
            params={[
              { symbol: <>t<sub>prop</sub>, t<sub>trans</sub></>, meaning: "One-way propagation and frame transmit times" },
              { symbol: "z, e, d", meaning: <>(<i>p</i>&minus;1)(<i>q</i>&minus;1), public exponent, private exponent</> },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
