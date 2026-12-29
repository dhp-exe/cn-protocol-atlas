#!/usr/bin/env python3
"""Extract and crop 16 architecture/topology diagrams from Kurose & Ross lecture PDFs."""
import os
import subprocess
import tempfile

SLIDES_DIR = "/Users/dohuuphuoc/Networking HCMUT/slides"
OUT_DIR = "/Users/dohuuphuoc/Networking HCMUT/cn-cheatsheet-app/public/diagrams"

# (slug, chapter, page, x0, y0, x1, y1, optional ffmpeg pre-scale filter)
DIAGRAMS: list[tuple[str, int, int, float, float, float, float, str | None]] = [
    ("ch02-client-server", 2, 7, 0.56, 0.20, 0.98, 0.93, None),
    ("ch02-p2p-arch", 2, 8, 0.58, 0.20, 0.98, 0.95, None),
    ("ch02-socket-layers", 2, 10, 0.18, 0.57, 0.87, 0.94, None),
    ("ch02-dns-hierarchy", 2, 62, 0.05, 0.20, 0.98, 0.56, None),
    ("ch03-tcp-demux", 3, 21, 0.04, 0.135, 0.97, 0.872, None),
    ("ch03-quic-handshake", 3, 140, 0.08, 0.24, 0.92, 0.86, None),
    ("ch04-router-arch", 4, 14, 0.16, 0.31, 0.87, 0.92, None),
    ("ch04-switching-fabrics", 4, 24, 0.06, 0.62, 0.88, 0.94, None),
    (
        "ch04-subnets-6",
        4,
        49,
        0.24,
        0.08,
        0.99,
        0.945,
        "drawbox=x=0:y=0:w=iw*0.14:h=ih*0.58:color=white:t=fill",
    ),
    ("ch04-ipv6-tunneling", 4, 74, 0.09, 0.168, 0.85, 0.985, None),
    (
        "ch05-hierarchical-ospf",
        5,
        48,
        0.025,
        0.44,
        0.98,
        0.985,
        "drawbox=x=iw*0.84:y=ih*0.90:w=iw*0.16:h=ih*0.10:color=white:t=fill",
    ),
    (
        "ch05-sdn-layers",
        5,
        73,
        0.02,
        0.16,
        0.98,
        0.96,
        "drawbox=x=1080:y=625:w=320:h=35:color=white:t=fill",
    ),
    ("ch06-vlan-trunk", 6, 78, 0.06, 0.20, 0.99, 0.90, None),
    ("ch07-80211-bss", 7, 21, 0.07, 0.19, 0.48, 0.97, None),
    ("ch07-4g-epc", 7, 39, 0.405, 0.22, 0.985, 0.88, None),
    ("ch08-tls13-handshake", 8, 68, 0.06, 0.20, 0.56, 0.86, None),
]


def get_dims(img_path: str) -> tuple[int, int]:
    out = subprocess.check_output(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", img_path],
        text=True,
    )
    w = h = 0
    for line in out.splitlines():
        if "pixelWidth:" in line:
            w = int(line.split(":")[-1].strip())
        elif "pixelHeight:" in line:
            h = int(line.split(":")[-1].strip())
    return w, h


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for slug, ch, page, x0, y0, x1, y1, extra_vf in DIAGRAMS:
            pdf_path = os.path.join(SLIDES_DIR, f"Chapter_{ch}_v8.0.pdf")
            prefix = os.path.join(tmp, slug)
            subprocess.run(
                ["pdftoppm", "-png", "-r", "240", "-f", str(page), "-l", str(page), pdf_path, prefix],
                check=True,
            )
            rendered = [
                os.path.join(tmp, f)
                for f in os.listdir(tmp)
                if f.startswith(slug + "-") and f.endswith(".png")
            ]
            if not rendered:
                raise RuntimeError(f"No rendered PNG for {slug}")
            src_png = rendered[0]
            w, h = get_dims(src_png)
            cx = int(round(x0 * w))
            cy = int(round(y0 * h))
            cw = int(round((x1 - x0) * w))
            ch_px = int(round((y1 - y0) * h))
            out_png = os.path.join(OUT_DIR, f"{slug}.png")
            parts = [f"crop={cw}:{ch_px}:{cx}:{cy}", "scale='min(1400,iw)':-1:flags=lanczos"]
            if extra_vf:
                parts.append(extra_vf)
            vf = ",".join(parts)
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", src_png, "-vf", vf, "-compression_level", "9", out_png],
                check=True,
            )
            ow, oh = get_dims(out_png)
            kb = os.path.getsize(out_png) // 1024
            print(f"{slug}.png: {ow}x{oh} ({kb} KB)")


if __name__ == "__main__":
    main()
