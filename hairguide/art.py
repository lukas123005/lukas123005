"""Monochrome vector illustrations for the hair guide (inline SVG strings)."""
import math

import numpy as np

INK = "#111111"
G1 = "#3a3a3a"
G2 = "#8a8a8a"
G3 = "#cfcfcf"
G4 = "#ececec"
PAPER = "#ffffff"

# ---------------------------------------------------------------- face shapes
# widths (fraction of max) at: forehead, cheekbones, jaw, chin; length ratio; jaw corner sharpness
FACES = {
    "oval": dict(f=.84, c=.92, j=.80, ch=.30, L=1.36, m=1.9),
    "round": dict(f=.90, c=1.0, j=.96, ch=.46, L=1.08, m=2.1),
    "square": dict(f=.97, c=1.0, j=.98, ch=.66, L=1.12, m=5.0),
    "oblong": dict(f=.80, c=.82, j=.80, ch=.46, L=1.58, m=3.2),
    "heart": dict(f=1.0, c=.92, j=.68, ch=.16, L=1.30, m=1.35),
    "diamond": dict(f=.66, c=1.0, j=.70, ch=.22, L=1.36, m=1.45),
    "triangle": dict(f=.72, c=.88, j=1.0, ch=.58, L=1.22, m=4.5),
}


def _face_points(p, W=200, n=90):
    """Upper face from control widths, lower face as a superellipse (m: 1.4 pointed, 2 round, 5 square)."""
    H = W * p["L"]
    m = p.get("m", 2.0)
    yj = .70
    ys = np.linspace(0, 1, n)
    up = ys <= yj
    w = np.interp(ys, [0.0, .06, .18, .46, yj], [.0, p["f"] * .62, p["f"], p["c"], p["j"]])
    k = np.ones(5) / 5
    w_s = np.convolve(np.r_[w[0].repeat(2), w, w[-1].repeat(2)], k, mode="valid")
    w = np.where(up, w_s, w)
    top = ys < .2
    w[top] = np.maximum(w[top], p["f"] * np.sqrt(np.clip(1 - ((.2 - ys[top]) / .2) ** 2, 0, 1)))
    low = ~up
    u = (ys[low] - yj) / (1 - yj)
    w[low] = p["j"] * np.clip(1 - u ** m, 0, 1) ** (1 / m)
    xs_r = W / 2 + w * W / 2
    xs_l = W / 2 - w * W / 2
    pts = [(xs_r[i], ys[i] * H) for i in range(n)] + [(xs_l[i], ys[i] * H) for i in range(n - 1, -1, -1)]
    return pts, H


def face_svg(name, size=220, guides=True, label=None, hair=None):
    p = FACES[name]
    W = 200
    pts, H = _face_points(p, W)
    pad = 34
    vb_w, vb_h = W + pad * 2, H + pad * 2 + 30
    d = "M" + " L".join(f"{x + pad:.1f},{y + pad:.1f}" for x, y in pts) + " Z"
    s = [f'<svg viewBox="0 0 {vb_w:.0f} {vb_h:.0f}" width="{size}" xmlns="http://www.w3.org/2000/svg">',
         '<defs><linearGradient id="sk" x1="0" x2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset=".55" stop-color="#ffffff"/>'
         '<stop offset="1" stop-color="#e2e2e2"/></linearGradient></defs>']
    # neck + ears
    cy = pad + H * .46
    s.append(f'<path d="M{pad + W * .36},{pad + H * .92} L{pad + W * .34},{vb_h - 4} M{pad + W * .64},{pad + H * .92} L{pad + W * .66},{vb_h - 4}" '
             f'stroke="{INK}" stroke-width="2" fill="none"/>')
    hw_c = p["c"] * W / 2
    for sgn in (-1, 1):
        ex = pad + W / 2 + sgn * (hw_c - 2)
        s.append(f'<ellipse cx="{ex + sgn * 8:.1f}" cy="{cy + 8:.1f}" rx="10" ry="20" fill="url(#sk)" stroke="{INK}" stroke-width="2"/>')
    s.append(f'<path d="{d}" fill="url(#sk)" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>')
    # minimal features
    ey = pad + H * .44
    for sgn in (-1, 1):
        s.append(f'<path d="M{pad + W / 2 + sgn * 22 - 9},{ey} q9,-5 18,0" stroke="{G1}" stroke-width="2" fill="none"/>')
    s.append(f'<path d="M{pad + W / 2},{ey + 8} l-5,{H * .14:.1f} l9,0" stroke="{G2}" stroke-width="1.8" fill="none"/>')
    s.append(f'<path d="M{pad + W / 2 - 15},{pad + H * .74} q15,6 30,0" stroke="{G1}" stroke-width="2" fill="none"/>')
    if hair:
        s.append(hair_svg_path(hair, pad, W, H, p))
    if guides:
        for yy, key in ((.18, "f"), (.46, "c"), (.70, "j")):
            hw = p[key] * W / 2
            y = pad + yy * H
            s.append(f'<line x1="{pad + W / 2 - hw:.1f}" y1="{y:.1f}" x2="{pad + W / 2 + hw:.1f}" y2="{y:.1f}" stroke="{G2}" '
                     f'stroke-width="1.3" stroke-dasharray="4 4"/>')
            s.append(f'<circle cx="{pad + W / 2 - hw:.1f}" cy="{y:.1f}" r="2.6" fill="{INK}"/><circle cx="{pad + W / 2 + hw:.1f}" cy="{y:.1f}" r="2.6" fill="{INK}"/>')
        s.append(f'<line x1="{pad - 16}" y1="{pad}" x2="{pad - 16}" y2="{pad + H:.1f}" stroke="{G2}" stroke-width="1.3" stroke-dasharray="4 4"/>')
    s.append("</svg>")
    return "".join(s)


def hair_svg_path(style, pad, W, H, p):
    """Simple monochrome hair silhouettes on top of the face (front view)."""
    cx = pad + W / 2
    top = pad
    fw = p["f"] * W / 2 + 6
    g = f'fill="{INK}" stroke="{INK}" stroke-width="1"'
    if style == "quiff":
        return (f'<path d="M{cx - fw},{top + H * .2} C{cx - fw},{top - 30} {cx - 10},{top - 70} {cx + 40},{top - 52} '
                f'C{cx + fw + 10},{top - 34} {cx + fw},{top + 10} {cx + fw},{top + H * .2} '
                f'C{cx + fw - 20},{top + H * .1} {cx - fw + 20},{top + H * .1} {cx - fw},{top + H * .2} Z" {g}/>')
    if style == "crop":
        return (f'<path d="M{cx - fw},{top + H * .22} C{cx - fw},{top - 18} {cx + fw},{top - 18} {cx + fw},{top + H * .22} '
                f'L{cx + fw - 14},{top + H * .2} l-12,-10 l-14,12 l-14,-11 l-14,12 l-14,-11 l-14,12 l-14,-11 l-14,12 l-14,-10 l-14,11 '
                f'L{cx - fw},{top + H * .22} Z" {g}/>')
    if style == "sidepart":
        return (f'<path d="M{cx - fw},{top + H * .2} C{cx - fw},{top - 22} {cx + fw},{top - 26} {cx + fw},{top + H * .2} '
                f'C{cx + fw - 30},{top + H * .06} {cx - 10},{top + H * .02} {cx - 30},{top + H * .06} '
                f'L{cx - 34},{top + 2} L{cx - 40},{top + H * .07} C{cx - 50},{top + H * .1} {cx - fw + 6},{top + H * .14} {cx - fw},{top + H * .2} Z" {g}/>'
                f'<path d="M{cx - 34},{top + 2} L{cx - 38},{top + H * .07}" stroke="#fff" stroke-width="2"/>')
    if style == "fringe":
        return (f'<path d="M{cx - fw},{top + H * .26} C{cx - fw},{top - 18} {cx + fw},{top - 18} {cx + fw},{top + H * .26} '
                f'C{cx + fw - 30},{top + H * .2} {cx + 10},{top + H * .27} {cx - 20},{top + H * .22} C{cx - 50},{top + H * .27} {cx - fw + 14},{top + H * .2} {cx - fw},{top + H * .26} Z" {g}/>')
    if style == "slick":
        return (f'<path d="M{cx - fw},{top + H * .2} C{cx - fw},{top - 28} {cx + fw},{top - 28} {cx + fw},{top + H * .2} '
                f'C{cx + fw - 24},{top + H * .05} {cx - fw + 24},{top + H * .05} {cx - fw},{top + H * .2} Z" {g}/>'
                + "".join(f'<path d="M{cx - 50 + k * 25},{top + H * .07} C{cx - 48 + k * 25},{top - 4} {cx - 40 + k * 25},{top - 12} {cx - 30 + k * 25},{top - 16}" '
                          f'stroke="#666" stroke-width="2" fill="none"/>' for k in range(4)))
    if style == "curly":
        circles = "".join(f'<circle cx="{cx - fw + 14 + i * (2 * fw - 28) / 7:.1f}" cy="{top + 6 + (i % 2) * 10 - 18 * math.sin(math.pi * i / 7):.1f}" r="22" {g}/>'
                          for i in range(8))
        return circles + f'<path d="M{cx - fw},{top + H * .2} C{cx - fw},{top} {cx + fw},{top} {cx + fw},{top + H * .2} C{cx},{top + H * .1} {cx},{top + H * .1} {cx - fw},{top + H * .2} Z" {g}/>'
    if style == "buzz":
        return (f'<path d="M{cx - fw},{top + H * .2} C{cx - fw},{top - 10} {cx + fw},{top - 10} {cx + fw},{top + H * .2} '
                f'C{cx + fw - 24},{top + H * .1} {cx - fw + 24},{top + H * .1} {cx - fw},{top + H * .2} Z" fill="{G2}" stroke="{G1}" stroke-width="1"/>')
    return ""


# ---------------------------------------------------------------- hair texture strands
def strands_svg(kind, size=120):
    s = [f'<svg viewBox="0 0 120 150" width="{size}" xmlns="http://www.w3.org/2000/svg">']
    for k in range(5):
        x0 = 18 + k * 21
        if kind == "straight":
            path = f"M{x0},10 L{x0},140"
        elif kind == "wavy":
            path = f"M{x0},10 " + " ".join(f"Q{x0 + (8 if i % 2 == 0 else -8)},{10 + 13 * (2 * i + 1)} {x0},{10 + 26 * (i + 1)}" for i in range(5))
        elif kind == "curly":
            path = f"M{x0},10 " + " ".join(f"C{x0 + 14},{10 + 18 * i} {x0 + 14},{28 + 18 * i} {x0},{28 + 18 * i} C{x0 - 14},{28 + 18 * i} {x0 - 6},{10 + 18 * i} {x0 + 2},{19 + 18 * i}" for i in range(7))
        else:  # coily
            path = f"M{x0},10 " + " ".join(f"C{x0 + 9},{10 + 10 * i} {x0 + 9},{20 + 10 * i} {x0},{20 + 10 * i} C{x0 - 9},{20 + 10 * i} {x0 - 6},{10 + 10 * i} {x0},{15 + 10 * i}" for i in range(13))
        s.append(f'<path d="{path}" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    s.append("</svg>")
    return "".join(s)


def thickness_svg(kind, size=120):
    w = {"fine": 1.2, "medium": 3, "thick": 6}[kind]
    s = [f'<svg viewBox="0 0 120 60" width="{size}" xmlns="http://www.w3.org/2000/svg">']
    s.append(f'<rect x="4" y="4" width="112" height="52" rx="10" fill="{G4}"/>')
    s.append(f'<path d="M14,40 C40,10 80,50 106,20" stroke="{INK}" stroke-width="{w}" fill="none" stroke-linecap="round"/>')
    s.append("</svg>")
    return "".join(s)


# ---------------------------------------------------------------- product containers (soft 3D, greyscale)
def _grad(id_, a="#f7f7f7", b="#c9c9c9", c="#8f8f8f"):
    return (f'<linearGradient id="{id_}" x1="0" x2="1"><stop offset="0" stop-color="{c}"/><stop offset=".22" stop-color="{b}"/>'
            f'<stop offset=".5" stop-color="{a}"/><stop offset=".8" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>')


def product_svg(kind, size=110, label=""):
    uid = f"g{kind}{size}"
    dark = kind in ("pomade_oil", "clay", "fiber", "spray", "gel")
    body = _grad(uid + "b", "#5a5a5a", "#2a2a2a", "#0d0d0d") if dark else _grad(uid + "b")
    cap = _grad(uid + "c", "#3d3d3d", "#1c1c1c", "#050505") if not dark else _grad(uid + "c", "#f2f2f2", "#cfcfcf", "#9a9a9a")
    txt = "#ffffff" if dark else INK
    s = [f'<svg viewBox="0 0 120 150" width="{size}" xmlns="http://www.w3.org/2000/svg"><defs>{body}{cap}</defs>',
         f'<ellipse cx="60" cy="142" rx="46" ry="6" fill="#000" opacity=".12"/>']
    if kind in ("pomade_oil", "pomade_water", "clay", "wax", "paste", "fiber"):  # tin / jar
        h = 44 if kind in ("pomade_oil", "pomade_water") else 64
        y0 = 140 - h
        s.append(f'<rect x="14" y="{y0}" width="92" height="{h}" rx="8" fill="url(#{uid}b)"/>')
        s.append(f'<rect x="10" y="{y0 - 22}" width="100" height="26" rx="7" fill="url(#{uid}c)"/>')
        s.append(f'<ellipse cx="60" cy="{y0 - 22}" rx="50" ry="4" fill="#fff" opacity=".25"/>')
        s.append(f'<text x="60" y="{y0 + h / 2 + 5}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="11" letter-spacing="1.5" fill="{txt}">{label}</text>')
    elif kind in ("shampoo", "conditioner", "cream", "gel", "tonic", "salt"):  # bottle / tube
        if kind in ("cream", "gel"):
            s.append(f'<path d="M34,22 L86,22 L80,128 Q60,136 40,128 Z" fill="url(#{uid}b)"/>')
            s.append(f'<rect x="42" y="126" width="36" height="14" rx="3" fill="url(#{uid}c)"/>')
            s.append(f'<rect x="34" y="16" width="52" height="8" rx="2" fill="#9a9a9a"/>')
            ty = 80
        else:
            s.append(f'<rect x="30" y="40" width="60" height="100" rx="14" fill="url(#{uid}b)"/>')
            if kind in ("salt", "tonic"):
                s.append(f'<rect x="50" y="18" width="20" height="24" rx="3" fill="url(#{uid}c)"/><rect x="56" y="10" width="20" height="10" rx="2" fill="url(#{uid}c)"/>')
            else:
                s.append(f'<rect x="44" y="22" width="32" height="20" rx="4" fill="url(#{uid}c)"/>')
            ty = 96
        s.append(f'<text x="60" y="{ty}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="10" letter-spacing="1.2" fill="{txt}">{label}</text>')
    elif kind in ("spray", "mousse", "powder"):
        if kind == "powder":
            s.append(f'<rect x="38" y="50" width="44" height="90" rx="10" fill="url(#{uid}b)"/>')
            s.append(f'<rect x="40" y="30" width="40" height="22" rx="5" fill="url(#{uid}c)"/>')
            s.append(f'<text x="60" y="100" text-anchor="middle" font-family="Inter" font-weight="700" font-size="9" letter-spacing="1" fill="{txt}">{label}</text>')
        else:
            s.append(f'<rect x="36" y="38" width="48" height="102" rx="8" fill="url(#{uid}b)"/>')
            s.append(f'<path d="M40,38 Q60,20 80,38 Z" fill="url(#{uid}c)"/><rect x="54" y="16" width="14" height="12" rx="2" fill="url(#{uid}c)"/>')
            s.append(f'<text x="60" y="94" text-anchor="middle" font-family="Inter" font-weight="700" font-size="9" letter-spacing="1" fill="{txt}">{label}</text>')
    s.append("</svg>")
    return "".join(s)


def hold_shine_svg(points, w=520, h=330):
    """points: list of (label, hold 0..1, shine 0..1)."""
    s = [f'<svg viewBox="0 0 {w} {h}" width="100%" xmlns="http://www.w3.org/2000/svg">']
    x0, y0, x1, y1 = 60, 20, w - 20, h - 50
    s.append(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{G4}" rx="8"/>')
    for k in range(1, 4):
        xx = x0 + (x1 - x0) * k / 4
        yy = y0 + (y1 - y0) * k / 4
        s.append(f'<line x1="{xx}" y1="{y0}" x2="{xx}" y2="{y1}" stroke="#fff" stroke-width="2"/><line x1="{x0}" y1="{yy}" x2="{x1}" y2="{yy}" stroke="#fff" stroke-width="2"/>')
    for lab, hold, shine, side in points:
        cx = x0 + 14 + (x1 - x0 - 28) * hold
        cy = y1 - 14 - (y1 - y0 - 28) * shine
        s.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="7" fill="{INK}"/>')
        if side == "r":
            s.append(f'<text x="{cx + 11:.1f}" y="{cy + 4:.1f}" font-family="Inter" font-size="12.5" font-weight="600" fill="{INK}">{lab}</text>')
        else:
            s.append(f'<text x="{cx - 11:.1f}" y="{cy + 4:.1f}" text-anchor="end" font-family="Inter" font-size="12.5" font-weight="600" fill="{INK}">{lab}</text>')
    return "".join(s)


def axes_labels(svg, hold_lbl, shine_lbl, low, high, w=520, h=330):
    x0, y0, x1, y1 = 60, 20, w - 20, h - 50
    extra = (f'<text x="{(x0 + x1) / 2}" y="{h - 14}" text-anchor="middle" font-family="Inter" font-size="12" font-weight="700" letter-spacing="2" fill="{G1}">{hold_lbl} →</text>'
             f'<text x="{x0}" y="{y1 + 18}" font-family="Inter" font-size="10.5" fill="{G2}">{low}</text>'
             f'<text x="{x1}" y="{y1 + 18}" text-anchor="end" font-family="Inter" font-size="10.5" fill="{G2}">{high}</text>'
             f'<text transform="translate(22,{(y0 + y1) / 2}) rotate(-90)" text-anchor="middle" font-family="Inter" font-size="12" font-weight="700" letter-spacing="2" fill="{G1}">{shine_lbl} →</text>')
    return svg + extra + "</svg>"


# ---------------------------------------------------------------- tool icons (line)
ICONS = {
    "towel": '<path d="M5 6h14v12H5z"/><path d="M5 10h14M9 6v12"/>',
    "spray": '<rect x="8" y="9" width="8" height="12" rx="2"/><path d="M10 9V6h4v3M14 5h3M18 3l2-1M18 5h3M18 7l2 1"/>',
    "dryer": '<path d="M3 9a5 5 0 0 1 5-5h9v8H8a5 5 0 0 1-5-3z"/><path d="M11 12l-1 8h4l1-8M17 6h3M17 10h3"/>',
    "hands": '<path d="M7 20c-2-2-3-5-3-8V8a1.5 1.5 0 0 1 3 0v3M7 11V5a1.5 1.5 0 0 1 3 0v6M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V6a1.5 1.5 0 0 1 3 0v8c0 3-1 5-3 6"/>',
    "comb": '<path d="M3 9h18v4H3z"/><path d="M5 13v5M8 13v5M11 13v5M14 13v5M17 13v5"/>',
    "brush": '<rect x="3" y="4" width="10" height="8" rx="3"/><path d="M13 8h8M5 12v3M8 12v3M11 12v3"/>',
    "drop": '<path d="M12 3c4 5 6 8 6 11a6 6 0 1 1-12 0c0-3 2-6 6-11z"/>',
    "clock": '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    "check": '<path d="M5 12l4 4 10-10"/>',
    "cross": '<path d="M6 6l12 12M18 6L6 18"/>',
    "scissors": '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5l12 10M8 16.5l12-10"/>',
}


def icon(name, size=18, color=INK, sw=1.7):
    return (f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" stroke="{color}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')
