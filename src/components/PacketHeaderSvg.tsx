import { useId, useState } from "react";
import type { PacketField } from "../data/packetHeaders";

interface PacketHeaderSvgProps {
  title: string;
  desc: string;
  rows: PacketField[][];
  highlightDiff?: boolean;
  onSelectField?: (field: PacketField) => void;
}

export function PacketHeaderSvg({
  title,
  desc,
  rows,
  highlightDiff = false,
  onSelectField,
}: PacketHeaderSvgProps) {
  const uid = useId();
  const [selectedOffset, setSelectedOffset] = useState<number | null>(null);

  const x0 = 64;
  const scale = 22;
  const rowH = 44;
  const gap = 8;
  const topY = 36;
  const totalW = x0 + 32 * scale + 24;
  const totalH = topY + rows.length * (rowH + gap) + 32;
  const boundaries = [0, 4, 8, 12, 16, 20, 24, 28, 32];

  const handlePick = (f: PacketField) => {
    setSelectedOffset(f.off);
    onSelectField?.(f);
  };

  return (
    <div className="svg-stage">
      <svg
        viewBox={`0 0 ${totalW} ${totalH}`}
        style={{ minWidth: `${Math.min(totalW, 640)}px` }}
        role="img"
        aria-labelledby={`${uid}-t ${uid}-d`}
      >
        <title id={`${uid}-t`}>{title}</title>
        <desc id={`${uid}-d`}>{desc}</desc>
        <rect width="100%" height="100%" fill="var(--paper)" />

        <g data-packet-axis="32" data-packet-source={title}>
          <line
            x1={x0}
            y1={24}
            x2={x0 + 32 * scale}
            y2={24}
            stroke="var(--rule-solid)"
            strokeWidth={1}
          />
          {boundaries.map((b) => {
            const bx = x0 + b * scale;
            return (
              <g key={b} data-bit-boundary={b}>
                <line x1={bx} y1={18} x2={bx} y2={26} stroke="var(--soft)" strokeWidth={1} />
                <text
                  x={bx}
                  y={13}
                  textAnchor="middle"
                  fill="var(--soft)"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {b}
                </text>
              </g>
            );
          })}
        </g>

        {rows.map((fields, ri) => {
          const ry = topY + ri * (rowH + gap);
          const rOff = ri * 32;
          return (
            <g key={rOff} data-packet-row={rOff}>
              <text
                x={x0 - 8}
                y={ry + rowH / 2 + 4}
                textAnchor="end"
                fill="var(--muted)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {rOff}
              </text>
              {fields.map((f) => {
                const fx = x0 + (f.off - rOff) * scale;
                const fw = f.w * scale;
                const isRem = Boolean(highlightDiff && f.v6 && f.v6.startsWith("REMOVED"));
                const isChg = Boolean(highlightDiff && f.v6 && !isRem && f.v6 !== f.name);
                const fill = isRem ? "var(--accent-tint)" : isChg ? "var(--paper-2)" : "var(--paper)";
                const stroke = isRem ? "var(--accent)" : isChg ? "var(--link)" : "var(--ink)";
                const lbl = highlightDiff && f.v6 ? f.v6 : f.name;
                const range = `${f.off}–${f.off + f.w - 1} / ${f.w}b`;
                const isFocal = selectedOffset === f.off;

                return (
                  <g
                    key={f.off}
                    className={`pkt-field${isFocal ? " is-focal" : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${f.name}, bits ${range}`}
                    onClick={() => handlePick(f)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handlePick(f);
                      }
                    }}
                  >
                    <rect
                      className="f-box"
                      x={fx}
                      y={ry}
                      width={fw}
                      height={rowH}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={1}
                    />
                    <text
                      x={fx + fw / 2}
                      y={ry + 18}
                      textAnchor="middle"
                      fill={isRem ? "var(--accent)" : "var(--ink)"}
                      fontSize={fw < 72 ? 9.5 : 11}
                      fontWeight="600"
                    >
                      {lbl}
                    </text>
                    <text
                      x={fx + fw / 2}
                      y={ry + 33}
                      textAnchor="middle"
                      fill="var(--soft)"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {range}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        <text
          x={x0}
          y={totalH - 8}
          fill="var(--soft)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {title} — 32-bit rows, contiguous bit-proportional widths
        </text>
      </svg>
    </div>
  );
}
