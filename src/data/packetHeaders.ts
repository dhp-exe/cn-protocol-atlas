export interface PacketField {
  off: number;
  w: number;
  name: string;
  v6?: string;
  desc: string;
}

export const TCP_HEADER_ROWS: PacketField[][] = [
  [
    { off: 0, w: 16, name: "Src Port", desc: "Sending socket port (part of TCP 4-tuple demux)." },
    { off: 16, w: 16, name: "Dst Port", desc: "Receiving socket port (e.g., 80 HTTP, 179 BGP)." },
  ],
  [
    { off: 32, w: 32, name: "Sequence Number", desc: "Byte-stream offset of FIRST data byte (not segment index). SYN and FIN each consume 1 seq#." },
  ],
  [
    { off: 64, w: 32, name: "Acknowledgement Number", desc: "Cumulative seq# of NEXT expected byte from peer." },
  ],
  [
    { off: 96, w: 4, name: "HLen", desc: "Header length in 32-bit words (min 5 = 20 bytes)." },
    { off: 100, w: 4, name: "Res", desc: "Reserved bits." },
    { off: 104, w: 8, name: "Flags CEUAPRSF", desc: "CWR, ECE (ECN), URG, ACK, PSH, RST, SYN, FIN." },
    { off: 112, w: 16, name: "Receive Window (rwnd)", desc: "Flow control: RcvBuffer − (LastByteRcvd − LastByteRead)." },
  ],
  [
    { off: 128, w: 16, name: "Checksum", desc: "1's-complement checksum over header, payload, and IP pseudo-header." },
    { off: 144, w: 16, name: "Urgent Ptr", desc: "Offset to end of urgent data." },
  ],
];

export const UDP_HEADER_ROWS: PacketField[][] = [
  [
    { off: 0, w: 16, name: "Source Port", desc: "Return port (optional). UDP demux uses (dst IP, dst port) only." },
    { off: 16, w: 16, name: "Dest Port", desc: "2-tuple demux key; multiple clients hit the SAME server socket." },
  ],
  [
    { off: 32, w: 16, name: "Length", desc: "Total bytes of UDP segment INCLUDING this 8-byte header." },
    { off: 48, w: 16, name: "Checksum", desc: "1's-complement sum with MSB carry wraparound + inversion. Does not guarantee zero errors." },
  ],
];

export const IPV46_HEADER_ROWS: PacketField[][] = [
  [
    { off: 0, w: 4, name: "Ver", v6: "Ver (6)", desc: "IP version (4 vs 6)." },
    { off: 4, w: 4, name: "HLen", v6: "REMOVED", desc: "IPv4 header length in 4B words. REMOVED in IPv6 (fixed 40B)." },
    { off: 8, w: 8, name: "ToS / ECN", v6: "Traffic Class", desc: "6-bit Diffserv + 2-bit ECN." },
    { off: 16, w: 16, name: "Total Length", v6: "Payload Len", desc: "IPv4 includes header; IPv6 counts payload only." },
  ],
  [
    { off: 32, w: 16, name: "16-bit ID", v6: "REMOVED (no frag)", desc: "Fragment identification. IPv6 forbids router fragmentation." },
    { off: 48, w: 3, name: "Flg", v6: "REMOVED", desc: "MF and DF flags." },
    { off: 51, w: 13, name: "Frag Offset", v6: "REMOVED", desc: "Payload offset in 8-byte units." },
  ],
  [
    { off: 64, w: 8, name: "TTL", v6: "Hop Limit", desc: "Decremented by 1 per router; 0 triggers ICMP 11/0." },
    { off: 72, w: 8, name: "Proto", v6: "Next Hdr", desc: "6=TCP, 17=UDP, 89=OSPF." },
    { off: 80, w: 16, name: "Header Checksum", v6: "REMOVED", desc: "Recomputed at every IPv4 router as TTL decrements. REMOVED in IPv6." },
  ],
  [
    { off: 96, w: 32, name: "Source IPv4 Address (32b)", v6: "128-bit Source Address", desc: "32-bit in IPv4; 128-bit in IPv6." },
  ],
  [
    { off: 128, w: 32, name: "Destination IPv4 Address (32b)", v6: "128-bit Destination Address", desc: "32-bit in IPv4; 128-bit in IPv6." },
  ],
];
