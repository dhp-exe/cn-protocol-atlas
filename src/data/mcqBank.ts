export type McqSvgId =
  | "ch02-http-trace"
  | "ch02-dns-arrows"
  | "ch03-cwnd-sawtooth"
  | "ch03-tcp-seqack"
  | "ch04-subnet-unlabeled"
  | "ch04-hol-snapshot"
  | "ch04-nat-checkpoints"
  | "ch05-dijkstra-graph"
  | "ch05-dv-triangle"
  | "ch05-bgp-hotpotato";

export interface McqStimulusMeta {
  kind: "image" | "svg";
  src?: string;
  svgId?: McqSvgId;
  alt: string;
  caption: string;
}

export interface McqItem {
  id: number;
  ch: "ch02" | "ch03" | "ch04" | "ch05" | "ch06" | "ch07" | "ch08";
  q: string;
  opts: string[];
  ans: number;
  exp: string;
  stimulus?: McqStimulusMeta;
}

const RAW_MCQS: Omit<McqItem, "id">[] = [
  // Ch 02 — Application Layer (10 text + 3 visual = 13)
  {ch:"ch02",q:"Which architectural trait distinguishes pure Peer-to-Peer (P2P) from Client–Server?",opts:["Peers rely on an always-on central server with a permanent IP","New peers add both service demand and upload service capacity (self-scaling)","Clients never communicate directly with other hosts","Core routers execute application logic on behalf of peers"],ans:1,exp:"In P2P, each arriving peer contributes upload bandwidth as well as demand, yielding self-scalability without an always-on server."},
  {ch:"ch02",q:"Where is TLS (Transport Layer Security) implemented in the Internet protocol stack?",opts:["Inside the OS network layer","Inside the OS transport layer","In the application layer, calling TLS libraries over TCP","In link-layer NIC firmware"],ans:2,exp:"Despite its name, TLS is implemented in the application layer above TCP; the OS transport stack sees plain TCP."},
  {ch:"ch02",q:"A base HTML page references 5 small images on the same server. Ignoring transmit time, how many RTTs does non-persistent HTTP/1.0 (serial) take vs persistent HTTP/1.1 (pipelined)?",opts:["12 RTTs vs 2 RTTs","12 RTTs vs 3 RTTs","6 RTTs vs 1 RTT","10 RTTs vs 2 RTTs"],ans:1,exp:"Non-persistent takes 2 RTTs per object (1 TCP + 1 HTTP) = 6 × 2 = 12 RTTs. Persistent HTTP/1.1 takes 1 TCP + 1 HTML + 1 pipelined batch = 3 RTTs."},
  {ch:"ch02",q:"When a proxy cache issues a Conditional GET (If-modified-since) for an unchanged resource, what does the origin server return?",opts:["200 OK with empty body","301 Moved Permanently","304 Not Modified with no object body","400 Bad Request"],ans:2,exp:"An up-to-date cached object triggers HTTP 304 Not Modified with an empty entity body, saving access-link bandwidth."},
  {ch:"ch02",q:"Why can installing a local Web cache with a 40% hit rate outperform upgrading an institution's access link by 100×?",opts:["The cache compresses TCP headers","Cache hits avoid both access-link queuing and the multi-second external Internet RTT","The cache switches HTTP from TCP to UDP","Origin servers prioritize proxy IP addresses"],ans:1,exp:"Hit traffic stays on the local LAN (~ms), bypassing the external Internet RTT (e.g., 2s) and reducing access-link utilization."},
  {ch:"ch02",q:"Why can HTTP/2 over a single TCP connection still experience stalling across multiple multiplexed objects?",opts:["HTTP/2 lacks frame headers","TCP packet-loss recovery blocks the entire underlying single TCP stream","HTTP/2 forbids persistent connections","HTTP/2 uses 7-bit ASCII framing"],ans:1,exp:"Framing solves application-level FCFS HOL blocking, but packet loss on the single TCP socket stalls all objects until TCP recovers."},
  {ch:"ch02",q:"Which statement correctly contrasts SMTP, HTTP, and IMAP?",opts:["SMTP is pull-based on TCP 25; HTTP is push-based","SMTP pushes 7-bit ASCII mail between servers on TCP 25; receiver UAs pull mail via IMAP or HTTP","Receiver UAs use SMTP to download messages from their mailbox","IMAP pushes mail between origin and destination mail servers"],ans:1,exp:"SMTP (TCP 25) is strictly push-based and 7-bit ASCII; receivers retrieve mail using IMAP (TCP 143) or HTTP webmail."},
  {ch:"ch02",q:"What does the value field of a DNS Type=MX resource record contain?",opts:["The IPv4 address of the mail server","The hostname of the mail server for that domain","The canonical alias of a web host","The IP address of the local DNS resolver"],ans:1,exp:"Both MX and NS records store hostnames rather than IP addresses; a subsequent Type=A query resolves the hostname to an IP."},
  {ch:"ch02",q:"In BitTorrent, what policies govern requesting chunks and sending chunks (tit-for-tat)?",opts:["Sequential request; equal-rate upload to all peers","Rarest-first request; send to top 4 uploaders (10s) plus optimistic unchoke of 1 random peer (30s)","Largest-first request; top 1 uploader only","Random chunk request; static peer list"],ans:1,exp:"Peers request rarest-first 256 Kb chunks and reciprocate to the top 4 uploaders every 10s, probing a random peer every 30s."},
  {ch:"ch02",q:"In Python socket programming, how does a TCP server differ from a UDP server?",opts:["UDP uses listen() and accept() for each client","TCP keeps one welcoming socket and creates a new connectionSocket per client via accept()","TCP requires sendto() with the destination IP/port on every write","UDP closes a per-client connectionSocket after each datagram"],ans:1,exp:"A UDP server uses one SOCK_DGRAM socket with recvfrom/sendto, whereas a TCP server calls accept() to spawn a connectionSocket per client."},
  {
    ch:"ch02",
    q:"Refer to the HTTP time-space trace above (RTT = 20 ms, object transmission times negligible). Which HTTP mode is depicted and what is the total time to finish receiving all 4 objects?",
    opts:["Non-persistent HTTP/1.0 · 160 ms (8 RTTs)","Persistent HTTP/1.1 with pipelining · 60 ms (3 RTTs)","Persistent HTTP/1.1 without pipelining · 100 ms (5 RTTs)","HTTP/3 over QUIC · 40 ms (2 RTTs)"],
    ans:1,
    exp:"One TCP handshake (1 RTT) + base HTML (1 RTT) + pipelined img1/img2/img3 batch (1 RTT) = 3 RTTs = 60 ms.",
    stimulus:{kind:"svg",svgId:"ch02-http-trace",alt:"HTTP request-response time-space diagram",caption:"Exam Fig A1 — Client–Server HTTP exchange trace (RTT = 20 ms)"}
  },
  {
    ch:"ch02",
    q:"In the numbered DNS lookup diagram above, which arrow carries the .edu TLD server referral, and which arrows are iterative queries?",
    opts:["Referral: Arrow 2 · Iterative queries: Arrows 1, 3, 5","Referral: Arrow 3 · Iterative queries: Arrows 2, 4, 6","Referral: Arrow 5 · Iterative queries: Arrows 3, 5, 7","Referral: Arrow 7 · Iterative queries: Arrows 1, 2, 4"],
    ans:1,
    exp:"Arrow 1 is recursive (Host→Local DNS). Local DNS then sends iterative queries along 2 (Root), 4 (.edu TLD), and 6 (umass.edu Auth); Root returns the .edu TLD referral on Arrow 3.",
    stimulus:{kind:"svg",svgId:"ch02-dns-arrows",alt:"Numbered 8-arrow DNS resolution diagram",caption:"Exam Fig A2 — Numbered DNS resolution steps across 5 servers"}
  },
  {
    ch:"ch02",
    q:"Based on the protocol-stack socket diagram above, which statement accurately describes the boundary between application code and OS kernel control?",
    opts:["Application developers control the socket, transport, and network layers","Application developers control only the process and application layer (above the socket); the OS controls Transport through Physical","The OS controls the application process while the app developer sets TCP congestion control","Sockets sit between the network layer and the link layer"],
    ans:1,
    exp:"The socket is the door between application and transport: app developers control process + app-layer messages, whereas the OS owns Transport, Network, Link, and Physical.",
    stimulus:{kind:"image",src:"./diagrams/ch02-socket-layers.png",alt:"Socket boundary between application and OS protocol layers",caption:"Exam Fig A3 — Process socket boundary across protocol layers"}
  },

  // Ch 03 — Transport Layer (10 text + 3 visual = 13)
  {ch:"ch03",q:"Two clients on different hosts send UDP datagrams to port 12000 on the same server. How does the server OS demultiplex them?",opts:["Spawns a separate socket per client IP","Delivers both datagrams to the SAME server UDP socket","Uses a 4-tuple hash to isolate them","Drops packets from the second client"],ans:1,exp:"UDP sockets are identified by the 2-tuple (dest IP, dest port), so all datagrams arriving at port 12000 enter the same socket."},
  {ch:"ch03",q:"Which property holds for the 8-byte UDP header and its 1's-complement checksum?",opts:["The Length field counts payload bytes only","Carryout from the MSB wraps around (+1 to LSB), and equal checksums still miss compensating bit flips","UDP checksum detects 100% of all multi-bit errors","UDP checksum covers only the 8-byte header"],ans:1,exp:"UDP Length includes the 8-byte header; 1's-complement addition wraps MSB carries to the LSB and cannot catch canceling flips in the same bit column."},
  {ch:"ch03",q:"What capability was added at rdt2.2 and rdt3.0 respectively?",opts:["rdt2.2 added timers; rdt3.0 added sequence numbers","rdt2.2 replaced NAKs with explicit ACK seq#s; rdt3.0 added a countdown timer for packet loss","rdt2.2 added pipelining; rdt3.0 added flow control","rdt2.2 added 1-bit seq#; rdt3.0 added selective repeat"],ans:1,exp:"rdt2.2 eliminated NAKs using ACK0/ACK1 (used by TCP), and rdt3.0 added a timer to recover from lost packets or ACKs."},
  {ch:"ch03",q:"Given link rate R = 1 Gbps, packet length L = 8000 bits, and RTT = 30 ms, what is stop-and-wait sender utilization U_sender?",opts:["0.27%","0.027%","2.7%","33.3%"],ans:1,exp:"L/R = 8000 / 10^9 = 0.008 ms. U = 0.008 / (30 + 0.008) ≈ 0.000267 = 0.027%."},
  {ch:"ch03",q:"When a packet times out, what do Go-Back-N (GBN) and Selective Repeat (SR) retransmit?",opts:["GBN resends only the timed-out packet; SR resends the whole window","GBN resends the oldest packet and all higher in-flight packets; SR resends ONLY the timed-out packet","Both resend only the oldest packet","Neither buffers or tracks timers"],ans:1,exp:"GBN uses one timer and resends base..nextseqnum-1; SR maintains a logical timer per packet and resends only the expired packet."},
  {ch:"ch03",q:"Why must Selective Repeat enforce window size N ≤ 2^(k−1) for a k-bit sequence number space?",opts:["To halve header overhead","To keep cumulative ACKs monotonic","To prevent a retransmitted old packet from being mistaken for a new wrapped-around packet","To prevent receiver buffer overflow"],ans:2,exp:"If N > 2^(k−1), lost ACKs leave sender and receiver windows out of sync so an old seq# falls inside the receiver's new window."},
  {ch:"ch03",q:"Which rules govern TCP sequence numbers, TimeoutInterval, and retransmissions?",opts:["Seq# counts segments; SampleRTT includes retransmissions","Seq# counts first data byte; SampleRTT ignores retransmissions; timeout resends only the single oldest unACKed segment","Ack# is the last received byte; timeout resends the entire window","EstimatedRTT weights SampleRTT by α = 0.5"],ans:1,exp:"TCP numbers bytes, skips SampleRTT on retransmitted segments (ambiguity), and retransmits only the single smallest-seq# unACKed segment on timeout."},
  {ch:"ch03",q:"During TCP connection setup and teardown, which statement is TRUE?",opts:["The 3rd handshake ACK cannot carry application data","In CLOSE_WAIT the server can still send data; the active closer waits 2×MSL in TIME_WAIT","FIN_WAIT_2 means the client can still send new data","SYN and FIN do not consume sequence numbers"],ans:1,exp:"The 3rd handshake segment (SYN=0) may piggyback client data; CLOSE_WAIT permits server transmission until it sends FIN, and TIME_WAIT lasts 2·MSL."},
  {ch:"ch03",q:"Upon receiving 3 duplicate ACKs, how do TCP Tahoe and TCP Reno update cwnd?",opts:["Both drop cwnd to 1 MSS","Tahoe drops cwnd to 1 MSS (Slow Start); Reno sets cwnd = ssthresh + 3 MSS (Fast Recovery)","Reno drops cwnd to 1 MSS; Tahoe halves cwnd","Neither updates ssthresh"],ans:1,exp:"Both drop cwnd to 1 MSS on timeout; on 3 dup ACKs, Tahoe drops to 1 MSS whereas Reno halves cwnd via Fast Recovery."},
  {ch:"ch03",q:"How do Explicit Congestion Notification (ECN) and QUIC operate across layers?",opts:["Routers set TCP ECE directly; QUIC gives each stream separate congestion control","Routers mark IP ToS (ECN=11) → receiver sets TCP ECE → sender sets CWR; QUIC runs over UDP with per-stream RDT and shared CC","ECN runs over UDP; QUIC runs over TCP","QUIC requires 2 serial handshakes before crypto setup"],ans:1,exp:"ECN uses 2 IP ToS bits plus TCP ECE/CWR flags; QUIC runs in the app layer over UDP with 1-RTT setup, independent stream RDT, and shared CC."},
  {
    ch:"ch03",
    q:"In the TCP demultiplexing diagram above, Host A and Host C both send segments to Server B on destination port 80 (one from Host C even uses source port 9157, same as Host A). Why do they arrive at different server sockets P4, P5, and P6?",
    opts:["Apache hashes the HTTP URL path to pick a socket","TCP sockets are identified by the full 4-tuple (Src IP, Src Port, Dst IP, Dst Port), so differing Src IP or Src Port selects a distinct socket","Server B assigns a new port number per packet","P4, P5, and P6 are UDP sockets sharing port 80"],
    ans:1,
    exp:"Even when Dst IP=B, Dst Port=80, and Src Port=9157 match, Host A and Host C differ in Src IP, so their 4-tuples map to distinct connection sockets.",
    stimulus:{kind:"image",src:"./diagrams/ch03-tcp-demux.png",alt:"TCP connection-oriented demultiplexing diagram across Host A, Server B, Host C",caption:"Exam Fig T1 — Server B demultiplexing incoming segments on port 80"}
  },
  {
    ch:"ch03",
    q:"Examine the TCP Reno cwnd trajectory above. Which loss events occurred after Round 8 and Round 12, and what is the new ssthresh entering Round 13?",
    opts:["Round 8: Timeout · Round 12: 3 Dup ACKs · ssthresh = 6 MSS","Round 8: 3 Dup ACKs · Round 12: Timeout · ssthresh = 5 MSS","Round 8: 3 Dup ACKs · Round 12: 3 Dup ACKs · ssthresh = 5 MSS","Round 8: Timeout · Round 12: Timeout · ssthresh = 1 MSS"],
    ans:1,
    exp:"After Round 8 (cwnd=12), cwnd halves to 6 (Fast Recovery → 3 Dup ACKs). After Round 12 (cwnd=10), cwnd drops to 1 MSS (Timeout) and ssthresh is set to 10/2 = 5 MSS.",
    stimulus:{kind:"svg",svgId:"ch03-cwnd-sawtooth",alt:"TCP Reno congestion window sawtooth graph across 13 rounds",caption:"Exam Fig T2 — Congestion window cwnd (MSS) vs transmission round"}
  },
  {
    ch:"ch03",
    q:"In the TCP byte-stream timeline above, ACK=100 is lost in the network while Host B receives the 2nd segment (Seq=100, 20 bytes) and replies before Host A's timer expires. What is X, and what happens at Host A?",
    opts:["X = 119; Host A still retransmits Seq=92","X = 120; Host A recognizes bytes up to 119 are cumulatively ACKed and does NOT retransmit Seq=92","X = 100; Host A enters Fast Retransmit","X = 121; Host A resets the connection"],
    ans:1,
    exp:"TCP Ack# indicates the next expected byte (100 + 20 = 120). Because TCP ACKs are cumulative, receiving ACK=120 before timeout confirms both segments and cancels any resend of Seq=92.",
    stimulus:{kind:"svg",svgId:"ch03-tcp-seqack",alt:"TCP Seq=92 and Seq=100 cumulative ACK time-space diagram",caption:"Exam Fig T3 — TCP cumulative acknowledgement across a lost ACK"}
  },

  // Ch 04 — Network Layer: Data Plane (10 text + 3 visual = 13)
  {ch:"ch04",q:"Which statement accurately contrasts router forwarding and routing?",opts:["Forwarding is software-based in ms; routing is hardware-based in ns","Forwarding is per-router input-to-output data-plane transfer in ns; routing is network-wide control-plane path selection in ms","Both run exclusively on remote SDN controllers","Routing examines MAC addresses; forwarding computes Dijkstra"],ans:1,exp:"Forwarding moves packets locally through a router in nanoseconds (hardware); routing computes end-to-end paths in milliseconds (software)."},
  {ch:"ch04",q:"Where does Head-of-the-Line (HOL) blocking occur inside a router?",opts:["In the output port buffer","In the input port queue when the head packet waits for a busy output port","Inside the routing processor CPU","Only in memory-based switching fabrics"],ans:1,exp:"HOL blocking occurs in input queues: a packet at the front waiting for a contended output port blocks packets behind it destined for idle outputs."},
  {ch:"ch04",q:"According to the N-flow router buffer sizing rule, how much buffering B should an output link of capacity C hold?",opts:["B = RTT · C · N","B = RTT · C / √N","B = C / (RTT · N)","B = √(RTT · C)"],ans:1,exp:"For N independent TCP flows, required output buffering scales down by √N: B = (RTT · C) / √N."},
  {ch:"ch04",q:"Under non-preemptive priority scheduling, packets arrive in order 1(H), 2(L), 3(H), 4(H), 5(L) while the link transmits 1 packet per slot (2 begins before 4 arrives). What is the departure order?",opts:["1, 3, 4, 2, 5","1, 3, 2, 4, 5","1, 2, 3, 4, 5","1, 4, 3, 2, 5"],ans:1,exp:"Packet 3 preempts queued 2 in wait order, 2 starts transmitting before 4 arrives and finishes non-preemptively, then 4, then 5."},
  {ch:"ch04",q:"A 4000-byte IPv4 datagram (20B header + 3980B data) crosses a link with MTU = 1500B. What are (length, MF, offset) for the 3rd fragment?",opts:["(1040, 0, 2960)","(1040, 0, 370)","(1020, 0, 370)","(1040, 1, 370)"],ans:1,exp:"Frags 1 & 2 each carry 1480B data (2960B total). Frag 3 carries 3980 − 2960 = 1020B + 20B hdr = 1040B, MF=0, offset = 2960/8 = 370."},
  {ch:"ch04",q:"Where are fragmented IPv4 datagrams reassembled?",opts:["At the next-hop router with a larger MTU","At the egress router of the destination AS","ONLY at the final destination host","At every intermediate router"],ans:2,exp:"Reassembly happens solely at the final destination host to keep intermediate routers fast and stateless across paths."},
  {ch:"ch04",q:"Three routers connect in a triangle via point-to-point links, and each router attaches to one LAN. How many IP subnets exist?",opts:["3","4","6","9"],ans:2,exp:"Each of the 3 LANs is a subnet, and each of the 3 point-to-point router-to-router links is also a subnet (6 total)."},
  {ch:"ch04",q:"An ISP advertises aggregate block 200.23.16.0/20, while Org 1 (200.23.18.0/23) moves to a second ISP advertising /23. How do packets reach Org 1?",opts:["Random load balancing","Longest Prefix Matching (LPM) selects the /23 route over /20","ICMP redirects traffic after dropping","The /20 prefix always overrides /23"],ans:1,exp:"LPM matches the longest prefix (/23 beats /20), allowing mobile customer prefixes to override ISP aggregates."},
  {ch:"ch04",q:"Which facts hold for DHCP and NAT?",opts:["DHCP runs on TCP 67/68; NAT uses 10/8, 172.16/12, 192.168/16","DHCP uses UDP 67/68 with DORA broadcasts; NAT rewrites (IP, port) via a translation table using 10/8, 172.16/12, 192.168/16","DHCP provides only an IP address","NAT operates purely at Layer 2"],ans:1,exp:"DHCP runs over UDP (server 67, client 68) delivering IP, mask, router, and DNS; NAT translates private IPv4 blocks across Layer 3/4."},
  {ch:"ch04",q:"Which three IPv4 header items were removed in IPv6's fixed 40-byte header?",opts:["Source IP, Dest IP, Hop Limit","Header checksum, router fragmentation fields, and header options","Traffic class, payload length, and next header","Version, flow label, and protocol"],ans:1,exp:"IPv6 dropped the header checksum, fragmentation ID/flags/offset, and variable header options (moved to next-header chains)."},
  {
    ch:"ch04",
    q:"Count the distinct IP subnets in the unlabeled router topology above (assume each router interface connects to either a host LAN or a point-to-point link).",
    opts:["3 subnets (one per host LAN)","4 subnets (3 LANs + 1 router core)","6 subnets (3 host LANs + 3 point-to-point router links)","9 subnets (one per interface)"],
    ans:2,
    exp:"Detaching every router interface yields 3 host LAN islands plus 3 point-to-point inter-router link islands = 6 IP subnets total.",
    stimulus:{kind:"svg",svgId:"ch04-subnet-unlabeled",alt:"Unlabeled 3-router triangle connected to 3 host LANs",caption:"Exam Fig D1 — Unlabeled multi-router IP topology"}
  },
  {
    ch:"ch04",
    q:"In the crossbar switch snapshot above, Output 1 is granted to Input 1's packet (P1). Why can Input 3's second packet (P4 → Out 3) NOT cross in this slot even though Output 3 is completely idle?",
    opts:["Crossbar fabrics can switch only one packet globally per cycle","Input 3 uses a FIFO queue, so stalled P3 (→ Out 1) causes Head-of-the-Line (HOL) blocking of P4","Output 3 buffers are full","TCP flow control paused Input 3"],
    ans:1,
    exp:"Because Input 3 is a single FIFO queue, P4 is stuck behind P3 while P3 waits for contended Output 1 — classic input-port HOL blocking.",
    stimulus:{kind:"svg",svgId:"ch04-hol-snapshot",alt:"3x3 crossbar input queues showing P4 behind stalled P3",caption:"Exam Fig D2 — Switch fabric input-queue contention snapshot"}
  },
  {
    ch:"ch04",
    q:"A LAN host at 10.0.0.1:3345 sends a packet to Web Server 128.119.40.186:80 through the NAT router above. What are the (Src IP:Port, Dst IP:Port) addresses at Checkpoint ②?",
    opts:["Src 10.0.0.1:3345 · Dst 128.119.40.186:80","Src 138.76.29.7:5001 · Dst 128.119.40.186:80","Src 138.76.29.7:3345 · Dst 10.0.0.1:5001","Src 128.119.40.186:80 · Dst 138.76.29.7:5001"],
    ans:1,
    exp:"Leaving the NAT onto the WAN (Checkpoint ②), NAT replaces private Src (10.0.0.1:3345) with its WAN entry (138.76.29.7:5001) while keeping Dst (128.119.40.186:80) unchanged.",
    stimulus:{kind:"svg",svgId:"ch04-nat-checkpoints",alt:"NAT translation topology with checkpoints 1 and 2",caption:"Exam Fig D3 — Outbound packet translation checkpoints across NAT"}
  },

  // Ch 05 — Network Layer: Control Plane (10 text + 3 visual = 13)
  {ch:"ch05",q:"How do Link State (LS) and Distance Vector (DV) differ in knowledge scope and fault blast radius?",opts:["LS is local to neighbors; DV floods global topology","LS floods global link costs (faulty node lies only about own links); DV exchanges neighbor vectors (0-cost lie black-holes the network)","DV has O(n²) message complexity; LS has count-to-infinity","Both fail identically when a router advertises 0 cost"],ans:1,exp:"In LS each router computes its own shortest-path tree; in DV routers blindly trust neighbors' path costs, propagating bogus 0-cost routes."},
  {ch:"ch05",q:"When can Link State routing suffer persistent route oscillations?",opts:["When link costs are fixed to 1","When link costs depend on carried traffic volume/congestion","When routers use priority queues","When AS-PATH exceeds 3 hops"],ans:1,exp:"Traffic-dependent link weights cause all routers to simultaneously swing traffic onto the currently unloaded path and back."},
  {ch:"ch05",q:"What does Poisoned Reverse solve in Distance Vector routing, and where does it fail?",opts:["Solves all loops of any size","Prevents 2-node count-to-infinity loops, but FAILS on loops spanning 3 or more nodes","Eliminates Bellman-Ford iterations on good news","Turns DV into OSPF"],ans:1,exp:"Poisoned reverse advertises ∞ back to the next-hop neighbor, breaking 2-node loops, but cannot detect loops of 3+ routers."},
  {ch:"ch05",q:"Which underlying protocols carry OSPF and BGP messages respectively?",opts:["OSPF over TCP 179; BGP over UDP 520","OSPF directly over IP (protocol 89); BGP over TCP (port 179)","Both run directly over IP","OSPF over UDP 67; BGP over IP 89"],ans:1,exp:"OSPF runs directly atop IP (protocol 89) with authentication; BGP establishes semi-permanent TCP sessions on port 179."},
  {ch:"ch05",q:"In Hierarchical OSPF, what are the roles of Area 0, ABRs, and ASBRs?",opts:["Area 0 is only for external BGP peers","Area 0 is the backbone; ABRs summarize area distances into Area 0; ASBRs connect to other ASes","ABRs run only within local areas and never touch Area 0","ASBRs replace iBGP inside the AS"],ans:1,exp:"Hierarchical OSPF limits LSA flooding per area; Area Border Routers summarize into Backbone Area 0 and AS Boundary Routers peer externally."},
  {ch:"ch05",q:"Which exact priority order does BGP use to select among candidate routes?",opts:["Hot Potato > Shortest AS-PATH > Local Preference","Local Preference > Shortest AS-PATH > Closest NEXT-HOP (Hot Potato)","Shortest AS-PATH > Local Preference > Hot Potato","Lowest OSPF cost always overrides Local Preference"],ans:1,exp:"BGP checks Local Preference (policy) first, then shortest AS-PATH, then closest NEXT-HOP (Hot Potato min intra-AS OSPF cost)."},
  {ch:"ch05",q:"Under standard ISP commercial policy, why does dual-homed customer X not advertise routes learned from ISP B to ISP C?",opts:["eBGP forbids advertising /24 prefixes","So X is not used as free transit between ISP B and ISP C","iBGP blocks all external advertisements","To force Hot-Potato routing inside ISP B"],ans:1,exp:"ISPs and customers avoid carrying transit traffic for non-customers by withholding non-customer routes from other providers/peers."},
  {ch:"ch05",q:"In SDN / OpenFlow, which message does a switch send to the controller on a link failure or unmatched packet, and how do ODL and ONOS differ?",opts:["Switch sends modify-state; ODL uses Intent","Switch sends port-status or packet-in over TCP; ODL centers on SAL while ONOS emphasizes Intent Framework + distributed core","Controller sends packet-in; switch sends flow-removed","OpenFlow runs over UDP 53"],ans:1,exp:"Switches notify controllers via asynchronous port-status/packet-in; controllers push rules via modify-state. ODL uses SAL; ONOS highlights Intent & clustering."},
  {ch:"ch05",q:"In Traceroute, which ICMP Type/Code pairs do intermediate routers and the final destination host return?",opts:["Routers: 0/0 Echo Reply; Host: 11/0 TTL Expired","Routers: 11/0 TTL Expired; Host: 3/3 Dest Port Unreachable","Both return 11/0 TTL Expired","Routers: 3/3; Host: 0/0"],ans:1,exp:"Probes use an unlikely UDP port; routers drop at TTL=0 sending ICMP 11/0, and the destination host responds with ICMP 3/3."},
  {ch:"ch05",q:"How do SNMP and NETCONF/YANG differ?",opts:["SNMP uses YANG over TLS; NETCONF uses SMI over UDP","SNMP uses SMI/MIB for device monitoring; NETCONF uses XML RPC over TLS with YANG schemas for atomic multi-device configuration","NETCONF cannot roll back failed edits","Both encode messages in binary ASN.1"],ans:1,exp:"SNMP/MIB/SMI monitors individual devices; NETCONF/YANG executes XML RPCs over TLS supporting network-wide locks and atomic commits."},
  {
    ch:"ch05",
    q:"Running Dijkstra's Link-State algorithm from source node u on the weighted graph above, what is the finalized least cost D(z) and what is u's forwarding-table first hop to reach w?",
    opts:["D(z) = 6 · first hop to w is (u, w)","D(z) = 4 · first hop to w is (u, x)","D(z) = 5 · first hop to w is (u, v)","D(z) = 4 · first hop to w is (u, v)"],
    ans:1,
    exp:"Shortest path to w is u→x→y→w (1+1+1 = 3), and to z is u→x→y→z (1+1+2 = 4). Both enter via link (u, x).",
    stimulus:{kind:"svg",svgId:"ch05-dijkstra-graph",alt:"6-node weighted network graph for Dijkstra shortest path",caption:"Exam Fig C1 — Weighted link-state graph from source u"}
  },
  {
    ch:"ch05",
    q:"In the Distance Vector graph above (without Poisoned Reverse), c(x,y) suddenly increases from 4 to 60 while z still advertises stale Dz(x) = 5. What values do y and z compute for Dy(x) at t=0 and Dz(x) at t=1?",
    opts:["t=0: Dy(x)=60 · t=1: Dz(x)=50","t=0: Dy(x)=6 (via z) · t=1: Dz(x)=7 (via y)","t=0: Dy(x)=50 · t=1: Dz(x)=51","t=0: Dy(x)=5 · t=1: Dz(x)=6"],
    ans:1,
    exp:"At t=0, y picks min(60, 1 + 5) = 6 via z. At t=1, z hears Dy(x)=6 and updates Dz(x) = min(50, 1 + 6) = 7 via y — starting a count-to-infinity loop.",
    stimulus:{kind:"svg",svgId:"ch05-dv-triangle",alt:"3-node triangle x-y-z with link c(x,y) jumping from 4 to 60",caption:"Exam Fig C2 — Distance Vector triangle after c(x,y) jumps 4 → 60"}
  },
  {
    ch:"ch05",
    q:"Router 2d in AS2 learns two routes to prefix x via border routers 2a and 2c, which tie on Local Preference and AS-PATH length. Based on the intra-AS OSPF costs shown above, which NEXT-HOP does 2d pick and why?",
    opts:["2c (cost 263) via Longest Prefix Match","2a (cost 201) via Hot-Potato routing (closest intra-AS NEXT-HOP)","Load-balances 50/50 between 2a and 2c","2c because eBGP always beats iBGP"],
    ans:1,
    exp:"When Local Pref and AS-PATH tie, BGP applies Hot-Potato routing: 2d chooses border router 2a because intra-AS OSPF cost 201 < 263.",
    stimulus:{kind:"svg",svgId:"ch05-bgp-hotpotato",alt:"AS2 BGP topology showing router 2d with OSPF costs 201 to 2a and 263 to 2c",caption:"Exam Fig C3 — Inter-AS BGP decision inside AS2"}
  },

  // Ch 06 — Link Layer & LANs (5)
  {ch:"ch06",q:"A link layer uses an (r+1)-bit CRC generator polynomial G to append r check bits. Which burst errors are guaranteed to be detected?",opts:["Only single-bit errors","All burst errors of length ≤ r bits (less than r+1 bits)","Only burst errors of length ≥ r+1","Zero multi-bit errors"],ans:1,exp:"Modulo-2 XOR division with an (r+1)-bit generator produces r CRC bits capable of detecting any burst error up to r bits long."},
  {ch:"ch06",q:"What is the maximum channel efficiency of Pure ALOHA vs Slotted ALOHA?",opts:["Pure: 37%; Slotted: 18%","Pure: 18% (1/2e); Slotted: 37% (1/e)","Pure: 50%; Slotted: 100%","Both achieve 37%"],ans:1,exp:"Pure ALOHA has a 2-frame-time vulnerable period, cutting peak efficiency to 1/(2e) ≈ 18% vs Slotted ALOHA's 1/e ≈ 37%."},
  {ch:"ch06",q:"In Ethernet CSMA/CD after the m-th collision, how is the binary exponential backoff wait chosen?",opts:["Wait exactly m × 512 bit times","Pick K uniformly from {0, 1, …, 2^m − 1} and wait K × 512 bit times","Wait fixed DIFS + SIFS","Abort permanently after 1 collision"],ans:1,exp:"CSMA/CD doubles the contention window with each collision up to 2^m − 1 (capped at m=10) times 512 bit times."},
  {ch:"ch06",q:"Host A sends an IP datagram to Host B across Router R. What happens to ARP and the L2/L3 addresses?",opts:["A ARPs for B's MAC; MAC stays fixed while IP changes","A broadcasts ARP for R's MAC (unicast reply); IP src/dst stay A→B end-to-end while MAC src/dst rewrite at every hop","A sends ARP across R to B's LAN","Both MAC and IP rewrite at R"],ans:1,exp:"ARP never crosses routers: A resolves R's MAC, keeps IP_A→IP_B unchanged end-to-end, and R rewrites L2 MAC addresses on the next hop."},
  {ch:"ch06",q:"How do an L2 Ethernet switch and an L3 router differ on broadcast traffic and 802.1Q VLANs?",opts:["Switches isolate L2 broadcasts; routers flood them","Switches self-learn MACs and flood broadcasts unless segmented by VLANs (4B 802.1Q tag 0x8100 on trunks); routers isolate L2 broadcast domains","Routers require spanning tree to prevent loops","Switches decrement IP TTL on every frame"],ans:1,exp:"Switches forward L2 broadcasts within each VLAN (using 0x8100 802.1Q tags on trunk ports), whereas routers block L2 broadcasts."},

  // Ch 07 — Wireless & Mobile Networks (5)
  {ch:"ch07",q:"Why does IEEE 802.11 use CSMA/CA with link-layer ACKs instead of Ethernet's CSMA/CD?",opts:["802.11 only supports point-to-point wired cables","Strong outgoing transmit power drowns weak received signals and hidden terminals prevent detecting collisions at the receiver","802.11 has no propagation delay","Wireless links have zero bit errors"],ans:1,exp:"Fading and hidden terminals mean the sender cannot hear collisions happening at the receiver, requiring CSMA/CA and explicit SIFS ACKs."},
  {ch:"ch07",q:"In an 802.11 infrastructure-mode frame from a wireless host to an AP, what is Address 3?",opts:["The sending wireless host's MAC","The AP's BSSID MAC","The MAC address of the router interface attached to the AP","Used only in ad-hoc mode"],ans:2,exp:"Addr1=Rx, Addr2=Tx, Addr3=Router interface MAC so the AP can bridge 802.11 frames onto 802.3 Ethernet (Addr4 is ad-hoc only)."},
  {ch:"ch07",q:"Which 802.11 mechanism directly mitigates collisions caused by the Hidden Terminal problem?",opts:["Increasing DIFS above SIFS","RTS/CTS handshake broadcasting Duration (NAV) from the AP to all nearby stations","Disabling link-layer ACKs","Switching from CSMA/CA to Pure ALOHA"],ans:1,exp:"Because the AP's CTS reaches both A and hidden node C, C sets its NAV timer and defers during A's DATA+ACK exchange."},
  {ch:"ch07",q:"How do Indirect Routing and Direct Routing differ for mobile hosts, and how does 4G LTE tunnel user data?",opts:["Indirect routing breaks ongoing TCP connections; Direct routing uses triangle GTP tunnels","Indirect (triangle) routing tunnels via Home P-GW/HA to Visited S-GW/FA using GTP-U/UDP (transparent); Direct routing queries COA (non-transparent)","4G sends user traffic through the MME","Indirect routing requires updating every global BGP table"],ans:1,exp:"Indirect routing preserves transparency via Home→Visited GTP-U/UDP tunnels; MME/HSS are control plane while S-GW/P-GW form the data plane."},
  {ch:"ch07",q:"Why does standard TCP often achieve poor throughput over wireless and mobile links?",opts:["TCP headers cannot be encapsulated in 802.11 frames","TCP misinterprets wireless bit-error and handover packet losses as network congestion and cuts cwnd","UDP blocks TCP sockets on cellular networks","Mobile links invert TCP sequence numbers"],ans:1,exp:"TCP assumes packet loss equals router congestion, shrinking cwnd unnecessarily on wireless noise or brief handover drops."},

  // Ch 08 — Network Security (5)
  {ch:"ch08",q:"In RSA, which keys are used by Alice to send a confidential message to Bob, and by Bob to create a non-repudiable digital signature?",opts:["Confidentiality: Bob's private K_B−; Signature: Bob's public K_B+","Confidentiality: Bob's public K_B+; Signature: Bob's private K_B− on H(m)","Both use Alice's private key","Both use a symmetric AES key"],ans:1,exp:"Confidentiality encrypts with recipient's public key K_B+ (only Bob decrypts w/ K_B−); digital signatures sign H(m) with signer's private key K_B−."},
  {ch:"ch08",q:"Which defense stops playback (replay) attacks, and which stops Man-in-the-Middle (MITM) public-key impersonation?",opts:["Static encrypted passwords stop playback; MD5 stops MITM","A fresh Nonce R defeats playback; CA-signed public-key certificates defeat MITM","Source IP checks stop playback; 1's-complement checksum stops MITM","DES 56-bit stops both"],ans:1,exp:"Replaying an encrypted static password still succeeds unless tied to a once-in-a-lifetime Nonce R; CAs bind identity to public keys."},
  {ch:"ch08",q:"Why does TLS 1.3 derive 4 keys (K_c, M_c, K_s, M_s) and include a sequence number and record type in the record MAC?",opts:["To enable UDP broadcasting","Separate directional encryption/MAC keys prevent key reuse; seq# prevents replay/reordering and record type prevents TCP FIN truncation attacks","To avoid using Diffie-Hellman","To replace IPsec ESP headers"],ans:1,exp:"TLS separates client/server confidentiality and integrity keys and authenticates both seq# and record type (data vs close alert)."},
  {ch:"ch08",q:"Which statement accurately contrasts IPsec AH vs ESP and Transport vs Tunnel mode?",opts:["AH encrypts payloads; ESP provides authentication only","AH provides auth/integrity only (no encryption); ESP adds encryption. Tunnel mode encrypts the entire original IP datagram inside a new IP header","Transport mode hides original src/dst IPs","SPD stores SPIs; SAD defines high-level rules"],ans:1,exp:"Only ESP encrypts; Tunnel mode wraps the original IP header inside a new IP header. SPD holds policy ('what'); SAD holds SA state ('how')."},
  {ch:"ch08",q:"What vulnerability remains in a stateless firewall ACL that drops inbound TCP segments with ACK=0, and how does an IDS add protection?",opts:["Internal hosts cannot open TCP connections; IDS blocks ARP","Attackers can send forged inbound segments with ACK=1 without an open connection (fixed by Stateful firewalls); IDS performs Deep Packet Inspection and cross-packet correlation","Stateless firewalls already track SYN/FIN state; IDS only checks IP headers","Dropping ACK=0 blocks all DNS UDP replies"],ans:1,exp:"Stateless ACLs admit stray ACK=1 packets; stateful firewalls track connection tables, while IDSs inspect payloads (DPI) and correlate port scans/DoS."}
];

export const MCQ_BANK: McqItem[] = RAW_MCQS.map((item, id) => ({ ...item, id }));
