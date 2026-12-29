export interface SlideDiagramMeta {
  id: string;
  src: string;
  title: string;
  source: string;
  caption: string;
}

export const SLIDE_DIAGRAMS: Record<string, SlideDiagramMeta> = {
  "ch02-client-server": {
    id: "ch02-client-server",
    src: "./diagrams/ch02-client-server.png",
    title: "Client–Server Paradigm",
    source: "Kurose & Ross 8e · Ch 2, Slide 7",
    caption: "Always-on data-center server with permanent IP; clients communicate only with the server, never directly with each other.",
  },
  "ch02-p2p-arch": {
    id: "ch02-p2p-arch",
    src: "./diagrams/ch02-p2p-arch.png",
    title: "Peer-to-Peer (P2P) Architecture",
    source: "Kurose & Ross 8e · Ch 2, Slide 8",
    caption: "Arbitrary end systems exchange chunks directly with self-scaling capacity (each peer brings both demand and upload bandwidth).",
  },
  "ch02-socket-layers": {
    id: "ch02-socket-layers",
    src: "./diagrams/ch02-socket-layers.png",
    title: "Process Sockets & OS Layer Boundary",
    source: "Kurose & Ross 8e · Ch 2, Slide 10",
    caption: "Application developer controls the process, socket, and message; the OS kernel owns Transport through Physical layers.",
  },
  "ch02-dns-hierarchy": {
    id: "ch02-dns-hierarchy",
    src: "./diagrams/ch02-dns-hierarchy.png",
    title: "Distributed Hierarchical DNS Database",
    source: "Kurose & Ross 8e · Ch 2, Slide 62",
    caption: "Three-tier DNS delegation tree: 13 logical Root servers → Top-Level Domain (.com/.org/.edu) → Authoritative servers.",
  },
  "ch03-tcp-demux": {
    id: "ch03-tcp-demux",
    src: "./diagrams/ch03-tcp-demux.png",
    title: "TCP 4-Tuple Connection-Oriented Demultiplexing",
    source: "Kurose & Ross 8e · Ch 3, Slide 21",
    caption: "Segments arriving at Server B:80 with distinct (Src IP, Src Port) tuples route to separate server sockets (P4, P5, P6).",
  },
  "ch03-quic-handshake": {
    id: "ch03-quic-handshake",
    src: "./diagrams/ch03-quic-handshake.png",
    title: "QUIC 1-RTT Combined Handshake vs TCP+TLS",
    source: "Kurose & Ross 8e · Ch 3, Slide 140",
    caption: "QUIC merges transport reliability, congestion control, auth, and crypto state into 1 RTT over UDP (vs 2 serial handshakes).",
  },
  "ch04-router-arch": {
    id: "ch04-router-arch",
    src: "./diagrams/ch04-router-arch.png",
    title: "Generic Router Architecture (Control vs Data Plane)",
    source: "Kurose & Ross 8e · Ch 4, Slide 14",
    caption: "Control plane routing processor runs in software (ms) above the dotted boundary; forwarding data plane runs in hardware (ns).",
  },
  "ch04-switching-fabrics": {
    id: "ch04-switching-fabrics",
    src: "./diagrams/ch04-switching-fabrics.png",
    title: "Three Switching Fabric Designs",
    source: "Kurose & Ross 8e · Ch 4, Slide 24",
    caption: "Memory (2 bus crossings via CPU), Bus (shared contention), and Crossbar interconnection network (parallel cell switching).",
  },
  "ch04-subnets-6": {
    id: "ch04-subnets-6",
    src: "./diagrams/ch04-subnets-6.png",
    title: "Subnet Topology Counting (6 Subnets)",
    source: "Kurose & Ross 8e · Ch 4, Slide 49",
    caption: "Detaching router interfaces reveals 6 isolated IP islands: 3 host LANs plus 3 point-to-point router-to-router links.",
  },
  "ch04-ipv6-tunneling": {
    id: "ch04-ipv6-tunneling",
    src: "./diagrams/ch04-ipv6-tunneling.png",
    title: "IPv6-in-IPv4 Tunneling Across IPv4 Core",
    source: "Kurose & Ross 8e · Ch 4, Slide 74",
    caption: "Boundary router B wraps the entire IPv6 datagram (Src:A, Dst:F) inside an IPv4 payload (Src:B, Dst:E) until exit router E.",
  },
  "ch05-hierarchical-ospf": {
    id: "ch05-hierarchical-ospf",
    src: "./diagrams/ch05-hierarchical-ospf.png",
    title: "Hierarchical OSPF (Backbone Area 0, ABRs & ASBR)",
    source: "Kurose & Ross 8e · Ch 5, Slide 48",
    caption: "LSAs flood only inside local areas; Area Border Routers summarize distances into Backbone Area 0, while ASBR peers externally.",
  },
  "ch05-sdn-layers": {
    id: "ch05-sdn-layers",
    src: "./diagrams/ch05-sdn-layers.png",
    title: "SDN Three-Layer Architecture & OpenFlow Separation",
    source: "Kurose & Ross 8e · Ch 5, Slide 73",
    caption: "Data-plane flow switches separate cleanly from the logically centralized remote controller and programmable northbound apps.",
  },
  "ch06-vlan-trunk": {
    id: "ch06-vlan-trunk",
    src: "./diagrams/ch06-vlan-trunk.png",
    title: "802.1Q VLAN Tagged Frame Format",
    source: "Kurose & Ross 8e · Ch 6, Slide 78",
    caption: "Trunk ports insert a 4-byte tag (TPID 0x8100 + 12-bit VLAN ID + 3-bit priority) after Source MAC and recompute the Ethernet CRC.",
  },
  "ch07-80211-bss": {
    id: "ch07-80211-bss",
    src: "./diagrams/ch07-80211-bss.png",
    title: "IEEE 802.11 Infrastructure BSS Architecture",
    source: "Kurose & Ross 8e · Ch 7, Slide 21",
    caption: "Wireless hosts associate with a Base Station Access Point (AP) per Basic Service Set (BSS), bridged via switch/router to the Internet.",
  },
  "ch07-4g-epc": {
    id: "ch07-4g-epc",
    src: "./diagrams/ch07-4g-epc.png",
    title: "4G LTE Radio Access Network & Enhanced Packet Core",
    source: "Kurose & Ross 8e · Ch 7, Slide 39",
    caption: "Control plane (MME + HSS) authenticates and tracks UEs; data plane tunnels user IP traffic across eNodeB ↔ S-GW ↔ P-GW.",
  },
  "ch08-tls13-handshake": {
    id: "ch08-tls13-handshake",
    src: "./diagrams/ch08-tls13-handshake.png",
    title: "TLS 1.3 1-RTT Handshake Sequence",
    source: "Kurose & Ross 8e · Ch 8, Slide 68",
    caption: "Client guesses DH key parameters in ClientHello; server picks cipher suite, sends certificate & DH share, enabling HTTPS GET in 1 RTT.",
  },
};
