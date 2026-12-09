"""Draws the 15 figures of the General Physics 1 practical pages
(public/assets/gp1/lab/fig/*.svg) in the course theme «رمال الطائف».
Run:  python tools/gp1_figures.py
"""
import math
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets", "gp1", "lab", "fig")
os.makedirs(OUT, exist_ok=True)

INK, BROWN, TER, OLI, MUT, SAND, PANEL, LINE = "#3B2A1F", "#5A3A22", "#B4532A", "#5E6B2B", "#7A6552", "#F3DFB6", "#FFFBF4", "#E3D3B6"
BLUE = "#2F6690"
FONT = "Tahoma,'Segoe UI',Arial,sans-serif"
MATH = "'Times New Roman',Times,serif"


def svg(name, w, h, body, alt):
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{alt}">'
         f'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
         f'<path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>'
         + "".join(f'<marker id="a{c[1:]}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>'
                   for c in (INK, BROWN, TER, OLI, MUT, BLUE))
         + f'</defs><rect width="{w}" height="{h}" rx="10" fill="{PANEL}"/>{body}</svg>')
    open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8").write(s)


def t(x, y, s, size=14, fill=INK, anchor="middle", weight="normal", font=FONT, italic=False, rtl=True):
    st = ' font-style="italic"' if italic else ""
    d = ""
    if rtl and any("؀" <= ch <= "ۿ" for ch in s):
        d = ' direction="rtl"'   # in RTL text, SVG "start" is the right edge
        anchor = {"start": "end", "end": "start"}.get(anchor, anchor)
    return f'<text x="{x:.1f}" y="{y:.1f}" font-family="{font}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}"{st}{d}>{s}</text>'


def m(x, y, s, size=16, fill=INK, anchor="middle"):
    """math symbol label (italic serif)"""
    return t(x, y, s, size, fill, anchor, font=MATH, italic=True, rtl=False)


def ln(x1, y1, x2, y2, c=INK, w=2, arrow=False, dash=None, start=False):
    a = f' marker-end="url(#a{c[1:]})"' if arrow else ""
    if start:
        a += f' marker-start="url(#a{c[1:]})"'
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"{a}{d} stroke-linecap="round"/>'


def rect(x, y, w, h, fill="none", stroke=INK, sw=2, rx=0):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def circ(x, y, r, fill="none", stroke=INK, sw=2):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def path(d, stroke=INK, sw=2, fill="none", extra=""):
    return f'<path d="{d}" stroke="{stroke}" stroke-width="{sw}" fill="{fill}" stroke-linejoin="round" stroke-linecap="round"{extra}/>'


# ---------------------------------------------------------------- circuit parts
def resistor_h(x1, x2, y, label=None, ly=-14):
    """zig-zag resistor between x1 and x2 on height y"""
    n, L = 6, x2 - x1
    pts = [(x1, y)]
    for i in range(n):
        pts.append((x1 + L * (i + .5) / n, y + (-8 if i % 2 == 0 else 8)))
    pts.append((x2, y))
    d = "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts)
    out = path(d, BROWN, 2.2)
    if label:
        out += m((x1 + x2) / 2, y + ly, label, 15, BROWN)
    return out


def resistor_v(x, y1, y2, label=None, lx=-18):
    n, L = 6, y2 - y1
    pts = [(x, y1)]
    for i in range(n):
        pts.append((x + (-8 if i % 2 == 0 else 8), y1 + L * (i + .5) / n))
    pts.append((x, y2))
    d = "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts)
    out = path(d, BROWN, 2.2)
    if label:
        out += m(x + lx, (y1 + y2) / 2 + 5, label, 15, BROWN)
    return out


def meter(x, y, letter, col=TER):
    return circ(x, y, 15, "#fff", col, 2.2) + t(x, y + 5.5, letter, 15, col, weight="bold", font=FONT, rtl=False)


def battery_h(x, y, label="6 V"):
    # long plate (+) at x-4, short plate (-) at x+4
    return (ln(x - 5, y - 16, x - 5, y + 16, INK, 2.5) + ln(x + 5, y - 9, x + 5, y + 9, INK, 4) +
            t(x - 14, y - 18, "+", 14, INK, rtl=False) + m(x, y + 34, label, 14, MUT))


def switch_h(x1, x2, y, label="S"):
    return (circ(x1, y, 3, INK, INK, 1) + circ(x2, y, 3, "#fff", INK, 1.5) + ln(x1, y, x2 - 3, y - 14, INK, 2) + m((x1 + x2) / 2, y - 20, label, 15))


# ================================================================== figures
def fig0_1():
    W, H = 560, 230
    x0, ppc = 40, 48  # px per cm, 0..10 cm
    b = rect(x0 - 10, 120, 500, 52, "#FBF4E6", BROWN, 2, 4)
    # worn start of the ruler
    b += path(f"M{x0-10} 120 L{x0+6} 120 L{x0-10} 140 Z", "none", 0, PANEL)
    for i in range(0, 101):
        x = x0 + i * ppc / 10
        h = 18 if i % 10 == 0 else (12 if i % 5 == 0 else 7)
        b += ln(x, 120, x, 120 + h, BROWN, 1.2 if i % 10 else 1.6)
        if i % 10 == 0:
            b += t(x, 160, str(i // 10), 13, BROWN, rtl=False)
    b += t(x0 + 470, 186, "cm", 12, MUT, rtl=False)
    a, c = 2.3, 9.1
    xa, xc = x0 + a * ppc, x0 + c * ppc
    b += rect(xa, 86, xc - xa, 30, "#C98A5B", BROWN, 2, 3)
    b += t((xa + xc) / 2, 107, "القضيب", 14, "#fff", weight="bold")
    for xx, lab in ((xa, "x₁ = 2.3 cm"), (xc, "x₂ = 9.1 cm")):
        b += ln(xx, 66, xx, 138, TER, 1.6, dash="4 3")
        b += m(xx, 58, lab, 15, TER)
    b += ln(xa + 4, 30, xc - 4, 30, OLI, 2, arrow=True, start=True)
    b += m((xa + xc) / 2, 22, "L = x₂ − x₁ = 6.8 cm", 15, OLI)
    b += t(x0 + 6, 210, "طرف المسطرة قد يكون متآكلًا: لا تبدأ القياس من الصفر", 13, MUT, anchor="start")
    svg("fig0-1", W, H, b, "قراءة طول قضيب على مسطرة مليمترية من طرفيه")


def fig0_2():
    W, H = 560, 300
    ox, oy, sx, sy = 70, 250, 80, 40  # 1 s = 80 px ; 1 m = 40 px
    b = ln(ox, oy, ox + 440, oy, INK, 1.8, arrow=True) + ln(ox, oy, ox, oy - 230, INK, 1.8, arrow=True)
    b += m(ox + 452, oy + 5, "t", 16, anchor="start") + t(ox + 468, oy + 5, "(s)", 13, MUT, anchor="start", rtl=False)
    b += m(ox - 6, oy - 238, "x", 16, anchor="end") + t(ox + 6, oy - 238, "(m)", 13, MUT, anchor="start", rtl=False)
    for i in range(1, 6):
        b += ln(ox + i * sx, oy, ox + i * sx, oy + 5, INK, 1.2) + t(ox + i * sx, oy + 20, str(i), 12, MUT, rtl=False)
    for j in range(1, 6):
        b += ln(ox - 5, oy - j * sy, ox, oy - j * sy, INK, 1.2) + t(ox - 10, oy - j * sy + 4, str(j), 12, MUT, anchor="end", rtl=False)
    v, x00 = 0.9, 0.2
    data = [(0.5, 0.70), (1.0, 1.05), (1.5, 1.62), (2.0, 1.95), (2.5, 2.48), (3.0, 2.85), (3.5, 3.40), (4.0, 3.80), (4.5, 4.30), (5.0, 4.65)]
    X = lambda q: ox + q * sx
    Y = lambda q: oy - q * sy
    b += ln(X(0), Y(x00), X(5.2), Y(x00 + v * 5.2), TER, 2.2)
    for tt, xx in data:
        b += ln(X(tt), Y(xx) - 6, X(tt), Y(xx) + 6, MUT, 1.2) + circ(X(tt), Y(xx), 3.6, BROWN, BROWN, 1)
    t1, t2 = 1.5, 4.0
    b += ln(X(t1), Y(x00 + v * t1), X(t2), Y(x00 + v * t1), OLI, 1.8, dash="5 3")
    b += ln(X(t2), Y(x00 + v * t1), X(t2), Y(x00 + v * t2), OLI, 1.8, dash="5 3")
    b += m((X(t1) + X(t2)) / 2, Y(x00 + v * t1) + 20, "Δt", 15, OLI)
    b += m(X(t2) + 8, (Y(x00 + v * t1) + Y(x00 + v * t2)) / 2 + 5, "Δx", 15, OLI, anchor="start")
    b += t(X(1.05), 40, "الميل = السرعة", 15, TER, weight="bold")
    b += m(X(1.05), 64, "v = Δx / Δt", 16, TER)
    svg("fig0-2", W, H, b, "منحنى الموضع والزمن لعربة تتحرك بسرعة ثابتة")


def fig1_1():
    W, H = 560, 340
    ox, oy = 250, 215
    F1, a1, F2, a2 = 175, 20, 125, 115
    p1 = (ox + F1 * math.cos(math.radians(a1)), oy - F1 * math.sin(math.radians(a1)))
    p2 = (p1[0] + F2 * math.cos(math.radians(a2)), p1[1] - F2 * math.sin(math.radians(a2)))
    Rx, Ry = p2[0] - ox, oy - p2[1]
    R = math.hypot(Rx, Ry)
    th = math.degrees(math.atan2(Ry, Rx))
    E = (ox - Rx * .55, oy + Ry * .55)
    b = ln(40, oy, 530, oy, MUT, 1.2, dash="6 4") + t(522, oy + 18, "خط الصفر 0°", 12, MUT, anchor="end")
    b += ln(ox, oy, *p1, BROWN, 3, arrow=True) + m((ox + p1[0]) / 2 + 6, (oy + p1[1]) / 2 + 22, "F₁", 18, BROWN)
    b += ln(*p1, *p2, OLI, 3, arrow=True) + m((p1[0] + p2[0]) / 2 + 18, (p1[1] + p2[1]) / 2 + 4, "F₂", 18, OLI, anchor="start")
    b += ln(ox, oy, *p2, TER, 3.2, arrow=True) + m((ox + p2[0]) / 2 - 14, (oy + p2[1]) / 2, "R", 19, TER, anchor="end")
    b += ln(ox, oy, *E, BLUE, 3, arrow=True, dash="8 5") + m(E[0] - 6, E[1] + 4, "E = −R", 16, BLUE, anchor="end")
    b += t(E[0] - 6, E[1] + 24, "القوة الموازِنة", 13, BLUE, anchor="end")
    r = 46
    b += path(f"M{ox + r} {oy} A{r} {r} 0 0 0 {ox + r * math.cos(math.radians(th)):.1f} {oy - r * math.sin(math.radians(th)):.1f}", TER, 1.6)
    b += m(ox + 54 * math.cos(math.radians(th / 2)) + 4, oy - 54 * math.sin(math.radians(th / 2)) + 4, "θ", 15, TER, anchor="start")
    b += m(ox + 60, oy - 4, "R", 11, TER, anchor="start")
    b += circ(ox, oy, 4, INK, INK, 1) + m(ox - 6, oy + 20, "O", 14, anchor="end")
    b += t(W - 20, 30, "رأس F₁ هو ذيل F₂", 13, MUT, anchor="end")
    b += t(W - 20, 50, "المحصلة من O إلى رأس F₂", 13, MUT, anchor="end")
    svg("fig1-1", W, H, b, "جمع قوتين بطريقة الرأس للذيل والقوة الموازنة")


def fig1_2():
    W, H = 560, 400
    cx, cy, Rr = 280, 200, 140
    b = circ(cx, cy, Rr + 8, "#EAD7B4", BROWN, 2) + circ(cx, cy, Rr, "#FBF4E6", BROWN, 1.5)
    for d in range(0, 360, 10):
        L = 14 if d % 30 == 0 else 7
        a = math.radians(d)
        b += ln(cx + (Rr - L) * math.cos(a), cy - (Rr - L) * math.sin(a), cx + Rr * math.cos(a), cy - Rr * math.sin(a), BROWN, 1.6 if d % 30 == 0 else 1)
        if d % 30 == 0:
            b += t(cx + (Rr - 28) * math.cos(a), cy - (Rr - 28) * math.sin(a) + 4, f"{d}°", 11, MUT, rtl=False)
    angs = [(20, BROWN, "m₁g"), (115, OLI, "m₂g"), (247, BLUE, "m₃g")]
    for d, col, lab in angs:
        a = math.radians(d)
        px, py = cx + (Rr + 16) * math.cos(a), cy - (Rr + 16) * math.sin(a)
        b += ln(cx + 10 * math.cos(a), cy - 10 * math.sin(a), px, py, col, 2.4)
        b += circ(px, py, 11, "#fff", INK, 2) + circ(px, py, 3, INK, INK, 1)
        lx, ly = cx + (Rr + 48) * math.cos(a), cy - (Rr + 48) * math.sin(a)
        b += m(lx, ly + 5, lab, 16, col)
    b += circ(cx, cy, 10, "#fff", TER, 3) + ln(cx - 3, cy, cx + 3, cy, INK, 1) + ln(cx, cy - 3, cx, cy + 3, INK, 1)
    b += t(cx + 18, cy + 26, "الحلقة في المركز", 12, MUT, anchor="start")
    b += t(30, 30, "منظر علوي", 15, BROWN, anchor="start", weight="bold")
    b += t(30, 52, "بكرة على الحافة", 13, MUT, anchor="start")
    b += t(30, 72, "يتدلى منها حامل أثقال", 13, MUT, anchor="start")
    b += t(W - 24, 380, "تتزن الحلقة حين يكون مجموع القوى صفرًا", 13, TER, anchor="end")
    svg("fig1-2", W, H, b, "منظر علوي لطاولة القوى وعليها ثلاثة خيوط فوق البكرات")


def fig2_1():
    W, H = 560, 400
    px, py, L, th = 280, 40, 260, 28
    a = math.radians(th)
    bx, by = px + L * math.sin(a), py + L * math.cos(a)
    b = rect(180, 26, 200, 14, "#C9B28A", BROWN, 1.5, 2)
    for i in range(10):
        b += ln(185 + i * 20, 26, 175 + i * 20, 16, BROWN, 1)
    b += ln(px, py, px, py + L + 30, MUT, 1.3, dash="6 4")
    b += ln(px, py, bx, by, INK, 2)
    b += path(f"M{px} {py + 70} A70 70 0 0 0 {px + 70 * math.sin(a):.1f} {py + 70 * math.cos(a):.1f}", TER, 1.6)
    b += m(px + 18, py + 92, "θ", 17, TER)
    b += m((px + bx) / 2 + 14, (py + by) / 2, "L", 17, INK, anchor="start")
    # equilibrium position arc
    b += path(f"M{px - L * math.sin(a):.1f} {py + L * math.cos(a):.1f} A{L} {L} 0 0 0 {bx:.1f} {by:.1f}", MUT, 1.2, extra=' stroke-dasharray="3 4"')
    ux, uy = -math.sin(a), -math.cos(a)   # along string toward pivot
    tx, ty = -math.cos(a), math.sin(a)    # tangential toward equilibrium
    # tension
    b += ln(bx, by, bx + ux * 95, by + uy * 95, BLUE, 2.8, arrow=True) + m(bx + ux * 95 - 10, by + uy * 95 + 4, "T", 17, BLUE, anchor="end")
    # weight
    b += ln(bx, by, bx, by + 110, BROWN, 2.8, arrow=True) + m(bx + 8, by + 112, "mg", 17, BROWN, anchor="start")
    # components
    c1 = 110 * math.cos(a)
    s1 = 110 * math.sin(a)
    b += ln(bx, by, bx - ux * c1, by - uy * c1, OLI, 2, arrow=True, dash="6 3")
    b += m(bx - ux * c1 + 8, by - uy * c1 + 12, "mg cos θ", 15, OLI, anchor="start")
    b += ln(bx, by, bx + tx * s1, by + ty * s1, TER, 2.6, arrow=True)
    b += m(bx + tx * s1 - 6, by + ty * s1 + 20, "mg sin θ", 15, TER, anchor="end")
    b += ln(bx - ux * c1, by - uy * c1, bx, by + 110, MUT, 1, dash="3 3") + ln(bx + tx * s1, by + ty * s1, bx, by + 110, MUT, 1, dash="3 3")
    b += circ(bx, by, 14, "#C98A5B", BROWN, 2)
    b += t(24, 300, "القوة المعيدة", 14, TER, anchor="start", weight="bold")
    b += m(24, 322, "F = −mg sin θ", 15, TER, anchor="start")
    b += t(24, 346, "تتجه دائمًا نحو موضع الاتزان", 13, MUT, anchor="start")
    svg("fig2-1", W, H, b, "القوى المؤثرة في ثقل بندول مزاح بزاوية ثيتا")


def fig3_1():
    W, H = 560, 440
    b = rect(70, 410, 260, 14, "#C9B28A", BROWN, 2, 3)            # base
    b += rect(90, 40, 12, 372, "#D8C39C", BROWN, 2, 2)            # rod
    b += rect(90, 52, 140, 12, "#D8C39C", BROWN, 2, 2)            # arm
    b += t(160, 36, "حامل وماسك", 13, MUT)
    sx, top, coil_end = 205, 64, 210
    b += ln(sx, top, sx, top + 14, INK, 2)
    d = f"M{sx} {top + 14}"
    n = 14
    for i in range(n):
        y = top + 14 + (coil_end - top - 14) * (i + .5) / n
        d += f" L{sx + (14 if i % 2 == 0 else -14)} {y:.1f}"
    d += f" L{sx} {coil_end}"
    b += path(d, BLUE, 2.2)
    b += ln(sx, coil_end, sx, coil_end + 18, INK, 2)
    py = coil_end + 18
    b += ln(sx, py, 330, py, TER, 2.6) + path(f"M330 {py-5} L342 {py} L330 {py+5} Z", TER, 1, TER)
    # pan + masses
    b += ln(sx, py, sx, py + 40, INK, 1.6)
    b += path(f"M{sx-38} {py+40} L{sx+38} {py+40} L{sx+28} {py+52} L{sx-28} {py+52} Z", BROWN, 2, "#C9B28A")
    for k in range(3):
        b += rect(sx - 24, py + 26 - k * 0 - 12 * (k + 1) + 12, 48, 11, "#9C7A55", BROWN, 1.5, 2)
    # meter rule (vertical)
    rx = 352
    b += rect(rx, 60, 34, 340, "#FBF4E6", BROWN, 2, 3)
    for i in range(0, 69):
        y = 70 + i * 4.8
        L = 14 if i % 10 == 0 else (10 if i % 5 == 0 else 5)
        b += ln(rx, y, rx + L, y, BROWN, 1)
        if i % 10 == 0:
            b += t(rx + 26, y + 4, str(i // 10 * 10), 10, MUT, rtl=False)
    b += t(rx + 17, 414, "cm", 11, MUT, rtl=False)
    # x0 and deltax
    y0 = py - 60
    b += ln(260, y0, 346, y0, MUT, 1.2, dash="4 3") + m(256, y0 + 5, "x₀", 15, MUT, anchor="end")
    b += ln(420, y0, 420, py, OLI, 2, arrow=True, start=True) + m(428, (y0 + py) / 2 + 5, "Δx", 17, OLI, anchor="start")
    b += ln(390, y0, 426, y0, OLI, 1) + ln(390, py, 426, py, OLI, 1)
    b += t(504, 120, "نابض حلزوني", 13, BLUE)
    b += ln(470, 126, 226, 150, BLUE, 1, dash="2 3")
    b += t(300, py - 10, "مؤشر", 13, TER)
    b += t(504, 230 - 20, "مسطرة مترية", 13, BROWN)
    b += t(sx + 16, py + 92, "كفة وأثقال مشقوقة", 13, BROWN, anchor="start")
    b += m(sx + 16, py + 114, "F = mg", 15, BROWN, anchor="start")
    b += ln(sx, py + 58, sx, py + 120, BROWN, 2.4, arrow=True)
    svg("fig3-1", W, H, b, "النابض وكفة الأثقال والمؤشر أمام مسطرة مترية رأسية")


def fig4_1():
    W, H = 560, 330
    L, Rt, T, B = 60, 500, 70, 240
    b = ln(L, T, 150, T) + switch_h(150, 200, T) + ln(200, T, 250, T)
    b += resistor_h(250, 330, T) + path("M260 92 L322 50", TER, 2, extra=f' marker-end="url(#a{TER[1:]})"') + m(290, 46, "Rh", 15, TER)
    b += ln(330, T, 385, T) + meter(400, T, "A") + ln(415, T, Rt, T)
    b += ln(Rt, T, Rt, B) + ln(Rt, B, 400, B) + resistor_h(300, 400, B, "R", 26) + ln(L, B, 300, B)
    b += ln(L, T, L, 140) + ln(L, 180, L, B)
    b += ln(L - 16, 155, L + 16, 155, INK, 2.5) + ln(L - 9, 165, L + 9, 165, INK, 4) + t(L + 26, 152, "+", 14, rtl=False) + m(L - 26, 166, "6 V", 14, MUT, anchor="end")
    b += ln(L, 140, L, 155) + ln(L, 165, L, 180)
    # voltmeter across R only
    b += circ(300, B, 3, INK, INK, 1) + circ(400, B, 3, INK, INK, 1)
    b += path(f"M300 {B} L300 {B+50} L335 {B+50}", OLI, 2) + meter(350, B + 50, "V", OLI) + path(f"M365 {B+50} L400 {B+50} L400 {B}", OLI, 2)
    b += t(530, 322, "الفولتميتر على التوازي مع R فقط", 13, OLI, anchor="end")
    b += t(530, 24, "المصدر والمفتاح والريوستات والأميتر وR على التوالي", 13, MUT, anchor="end")
    b += ln(Rt - 40, T, Rt - 20, T, TER, 2, arrow=True) + m(Rt - 30, T - 10, "I", 15, TER)
    svg("fig4-1", W, H, b, "دائرة قانون أوم: الفولتميتر بين طرفي المقاومة فقط")


def fig5_1():
    W, H = 560, 260
    L, Rt, T, B = 50, 510, 70, 200
    b = ln(L, T, 90, T)
    xs = [90, 180, 270, 360, 450]
    for i in range(4):
        b += resistor_h(xs[i] + 10, xs[i + 1] - 10, T, f"R{'₁₂₃₄'[i]}") + ln(xs[i], T, xs[i] + 10, T) + ln(xs[i + 1] - 10, T, xs[i + 1], T)
    b += ln(450, T, Rt, T) + ln(Rt, T, Rt, B) + ln(Rt, B, 400, B) + meter(385, B, "A") + ln(370, B, 300, B)
    b += switch_h(250, 300, B) + ln(250, B, 160, B) + battery_h(150, B) + ln(140, B, L, B) + ln(L, B, L, T)
    for k in range(4):
        x = 135 + 90 * k
        b += circ(x - 45, T, 3, INK, INK, 1) if k == 0 else ""
    b += ln(470, T, 495, T, TER, 2, arrow=True) + m(482, T - 10, "I", 15, TER)
    b += t(280, 250, "مسار واحد: التيار نفسه في كل المقاومات", 13, MUT)
    svg("fig5-1", W, H, b, "أربع مقاومات على التوالي")


def fig5_2():
    W, H = 560, 370
    xl, xr, top, bot = 150, 450, 50, 230
    b = ""
    ys = [top, top + 60, top + 120, top + 180]
    for i, y in enumerate(ys):
        b += ln(xl, y, 240, y) + resistor_h(240, 360, y, f"R{'₁₂₃₄'[i]}") + ln(360, y, xr, y)
        b += circ(xl, y, 3.5, INK, INK, 1) + circ(xr, y, 3.5, INK, INK, 1)
        b += ln(380, y, 404, y, TER, 1.8, arrow=True) + m(392, y - 8, f"I{'₁₂₃₄'[i]}", 13, TER)
    b += ln(xl, top, xl, bot) + ln(xr, top, xr, bot)
    # main line
    b += ln(xl, (top + bot) / 2, 60, (top + bot) / 2) + ln(60, (top + bot) / 2, 60, 290) + ln(60, 290, 160, 290)
    b += battery_h(170, 290) + ln(180, 290, 250, 290) + switch_h(250, 300, 290) + ln(300, 290, 365, 290) + meter(380, 290, "A") + ln(395, 290, 510, 290)
    b += ln(510, 290, 510, (top + bot) / 2) + ln(510, (top + bot) / 2, xr, (top + bot) / 2)
    b += ln(470, 290, 494, 290, TER, 2, arrow=True, start=False) + m(482, 280, "I", 15, TER)
    b += t(280, 354, "كل الفروع بين النقطتين نفسيهما: الجهد واحد، والتيار يتفرع", 13, MUT)
    svg("fig5-2", W, H, b, "أربع مقاومات على التوازي")


def fig6_1():
    W, H = 560, 460
    b = rect(60, 430, 260, 14, "#C9B28A", BROWN, 2, 3) + rect(80, 40, 12, 392, "#D8C39C", BROWN, 2, 2)
    b += rect(92, 52, 110, 10, "#D8C39C", BROWN, 2, 2)
    b += rect(180, 62, 44, 30, "#8D99AE", INK, 2, 3)  # electromagnet
    for i in range(4):
        b += ln(184 + i * 11, 64, 184 + i * 11, 90, "#C8322F", 2)
    b += circ(202, 104, 12, "#B8C2CC", INK, 2)        # ball at top
    b += circ(202, 380, 12, "#B8C2CC", MUT, 1, ) .replace('fill="#B8C2CC"', 'fill="none" stroke-dasharray="3 3"')
    b += ln(202, 122, 202, 360, MUT, 1.2, dash="4 4") + ln(202, 300, 202, 340, MUT, 1.6, arrow=True)
    b += rect(150, 392, 104, 14, "#5E6B2B", INK, 2, 2)  # catch pad
    # S dimension from bottom of ball to pad top
    b += ln(140, 116, 196, 116, TER, 1, dash="3 3") + ln(110, 392, 150, 392, TER, 1, dash="3 3")
    b += ln(130, 116, 130, 392, TER, 2.2, arrow=True, start=True) + m(122, 260, "S", 19, TER, anchor="end")
    # timer
    b += rect(360, 200, 160, 80, "#2B2B2B", INK, 2, 8) + rect(372, 214, 136, 34, "#0F1F0F", "#3A3A3A", 1, 3)
    b += t(440, 239, "0.452 s", 20, "#7CFC9A", font="'Courier New',monospace", rtl=False, weight="bold")
    b += t(440, 268, "عدّاد رقمي", 13, "#EAD7B4")
    b += path("M224 76 C300 76 330 150 380 200", "#C8322F", 1.6) + path("M254 399 C300 399 340 300 380 280", OLI, 1.6)
    b += t(232, 70, "مغناطيس كهربي", 13, INK, anchor="start")
    b += t(222, 120, "كرة فولاذية", 13, INK, anchor="start")
    b += t(262, 420, "لوح الالتقاط", 13, OLI, anchor="start")
    b += t(550, 322, "يبدأ العد لحظة فصل المغناطيس", 13, MUT, anchor="end")
    b += t(550, 342, "ويتوقف لحظة اصطدام الكرة باللوح", 13, MUT, anchor="end")
    svg("fig6-1", W, H, b, "جهاز السقوط الحر")


def fig7_1():
    W, H = 600, 320
    ay, lx, f = 160, 250, 80
    u = 130
    v = u * f / (u - f)
    ox, ix, h = lx - u, lx + v, 50
    hi = -h * v / u
    b = ln(20, ay, 580, ay, MUT, 1.3)
    b += path(f"M{lx} {ay-100} Q{lx+18} {ay} {lx} {ay+100} Q{lx-18} {ay} {lx} {ay-100} Z", BLUE, 2, "#D8E6F0")
    for xx, lab in ((lx - f, "F"), (lx + f, "F′"), (lx - 2 * f, "2F"), (lx + 2 * f, "2F′")):
        b += circ(xx, ay, 3.5, INK, INK, 1) + m(xx, ay + 22, lab, 14, MUT)
    b += ln(ox, ay, ox, ay - h, BROWN, 3.5, arrow=True) + t(ox, ay - h - 10, "الجسم", 13, BROWN)
    b += ln(ix, ay, ix, ay - hi, TER, 3.5, arrow=True) + t(ix, ay - hi + 22, "الصورة", 13, TER)
    tipx, tipy = ox, ay - h
    itx, ity = ix, ay - hi
    b += ln(tipx, tipy, lx, tipy, OLI, 1.8) + ln(lx, tipy, itx, ity, OLI, 1.8, arrow=False)
    b += ln(tipx, tipy, itx, ity, OLI, 1.8)
    b += ln(lx - 60, tipy, lx - 40, tipy, OLI, 1.8, arrow=True)
    b += ln(ox, ay + 52, lx, ay + 52, INK, 1.4, arrow=True, start=True) + m((ox + lx) / 2, ay + 70, "u", 16)
    b += ln(lx, ay + 52, ix, ay + 52, INK, 1.4, arrow=True, start=True) + m((lx + ix) / 2, ay + 70, "v", 16)
    b += t(lx, ay - 112, "عدسة محدبة", 13, BLUE)
    b += t(580, 300, "صورة حقيقية مقلوبة تُستقبل على حاجز", 13, MUT, anchor="end")
    svg("fig7-1", W, H, b, "تكون صورة حقيقية بعدسة محدبة")


def bench(W, y):
    b = rect(30, y, W - 60, 22, "#FBF4E6", BROWN, 2, 3)
    for i in range(0, 101):
        x = 40 + i * (W - 80) / 100
        L = 12 if i % 10 == 0 else (8 if i % 5 == 0 else 4)
        b += ln(x, y, x, y + L, BROWN, 1)
        if i % 10 == 0:
            b += t(x, y + 40, str(i), 10, MUT, rtl=False)
    b += t(W - 30, y - 6, "cm", 11, MUT, anchor="end", rtl=False)
    return b


def holder(x, y, top):
    return rect(x - 4, top, 8, y - top, "#8A6E4B", BROWN, 1.5, 2) + rect(x - 16, y - 6, 32, 8, "#8A6E4B", BROWN, 1.5, 2)


def fig7_2():
    W, H = 600, 260
    y = 190
    xo, xl, xs = 100, 300, 500
    b = bench(W, y)
    b += holder(xo, y, 120) + rect(xo - 34, 80, 40, 50, "#3B2A1F", INK, 2, 4) + rect(xo + 6, 88, 8, 34, "#FFE38A", INK, 1.5, 1)
    b += t(xo - 20, 66, "جسم مضيء", 13, BROWN)
    b += holder(xl, y, 140) + path(f"M{xl} 60 Q{xl+14} 100 {xl} 140 Q{xl-14} 100 {xl} 60 Z", BLUE, 2, "#D8E6F0") + t(xl, 50, "العدسة", 13, BLUE)
    b += holder(xs, y, 150) + rect(xs - 5, 60, 10, 90, "#FFFFFF", INK, 2, 1) + t(xs, 50, "الحاجز", 13, INK)
    b += ln(xo + 14, 105, xs - 6, 105, "#E8B13A", 1.2, dash="5 4")
    b += ln(xo + 10, 166, xl, 166, TER, 1.6, arrow=True, start=True) + m((xo + xl) / 2, 160, "u", 16, TER)
    b += ln(xl, 166, xs, 166, OLI, 1.6, arrow=True, start=True) + m((xl + xs) / 2, 160, "v", 16, OLI)
    b += t(W - 30, 26, "المسطرة الضوئية (مِنضدة بصرية)", 13, MUT, anchor="end")
    svg("fig7-2", W, H, b, "الجسم المضيء والعدسة والحاجز على المسطرة الضوئية")


def fig8_1():
    W, H = 600, 320
    ay, mx, f = 150, 500, 90
    u = 130
    v = u * f / (u - f)
    ox, ix, h = mx - u, mx - v, 45
    hi = h * v / u
    b = ln(20, ay, 540, ay, MUT, 1.3)
    b += path(f"M{mx-14} {ay-120} Q{mx+16} {ay} {mx-14} {ay+120}", BLUE, 4)
    for k in range(9):
        yy = ay - 110 + k * 27
        b += ln(mx + 4, yy, mx + 14, yy - 8, BLUE, 1)
    Fx, Cx = mx - f, mx - 2 * f
    b += circ(Fx, ay, 3.5, INK, INK, 1) + m(Fx, ay + 22, "F", 15, MUT) + circ(Cx, ay, 3.5, INK, INK, 1) + m(Cx, ay + 22, "C", 15, MUT)
    b += circ(mx, ay, 3.5, INK, INK, 1) + m(mx + 14, ay + 22, "P", 15, MUT)
    tip = (ox, ay - h)
    itip = (ix, ay + hi)
    b += ln(ox, ay, *tip, BROWN, 3.5, arrow=True) + t(ox, tip[1] - 10, "الجسم", 13, BROWN)
    b += ln(ix, ay, *itip, TER, 3.5, arrow=True) + t(ix, itip[1] + 22, "الصورة", 13, TER)
    # ray 1: parallel -> through F
    b += ln(*tip, mx, tip[1], OLI, 1.8) + ln(mx, tip[1], *itip, OLI, 1.8)
    # ray 2: through F -> parallel
    y2 = ay - h + (mx - ox) * (h / (Fx - ox))
    b += ln(*tip, mx, y2, OLI, 1.8) + ln(mx, y2, *itip, OLI, 1.8)
    # ray 3: to pole, symmetric reflection
    b += ln(*tip, mx, ay, OLI, 1.8) + ln(mx, ay, *itip, OLI, 1.8)
    b += ln(ox + 40, tip[1], ox + 60, tip[1], OLI, 1.8, arrow=True)
    b += ln(ox, 40, mx, 40, INK, 1.4, arrow=True, start=True) + m((ox + mx) / 2, 32, "u", 16)
    b += ln(ix, 22, mx, 22, INK, 1.4, arrow=True, start=True).replace('y1="22.0"', 'y1="14.0"').replace('y2="22.0"', 'y2="14.0"')
    b += m(ix + 30, 30, "v", 16, anchor="start")
    b += t(mx - 4, 300, "مرآة مقعرة", 13, BLUE, anchor="end")
    b += t(30, 300, "الجسم بين F و C ⇐ صورة حقيقية مقلوبة مكبرة أبعد من C", 13, MUT, anchor="start")
    svg("fig8-1", W, H, b, "تكون صورة حقيقية بمرآة مقعرة والجسم بين البؤرة ومركز التكور")


def fig8_2():
    W, H = 600, 260
    y = 190
    xo, xs, xm = 300, 160, 520
    b = bench(W, y)
    b += holder(xs, y, 150) + rect(xs - 4, 96, 8, 44, "#FFFFFF", INK, 2, 1) + t(xs - 10, 84, "حاجز صغير", 13, INK)
    b += holder(xo, y, 130) + rect(xo - 20, 84, 40, 46, "#3B2A1F", INK, 2, 4) + rect(xo - 24, 92, 6, 30, "#FFE38A", INK, 1.5, 1)
    b += t(xo, 72, "جسم مضيء", 13, BROWN)
    b += holder(xm, y, 150) + path(f"M{xm-6} 60 Q{xm+10} 105 {xm-6} 150", BLUE, 5) + t(xm, 50, "مرآة مقعرة", 13, BLUE)
    b += ln(xo + 20, 107, xm - 6, 107, "#E8B13A", 1.2, dash="5 4") + ln(xm - 6, 112, xs + 4, 118, "#E8B13A", 1.2, dash="5 4")
    b += ln(xo, 166, xm, 166, TER, 1.6, arrow=True, start=True) + m((xo + xm) / 2, 160, "u", 16, TER)
    b += ln(xs, 32, xm, 32, OLI, 1.6, arrow=True, start=True) + m((xs + xm) / 2 + 60, 26, "v", 16, OLI)
    b += t(30, 26, "المسطرة الضوئية", 13, MUT, anchor="start")
    svg("fig8-2", W, H, b, "الجسم المضيء والحاجز والمرآة المقعرة على المسطرة الضوئية")


def fig9_1():
    W, H = 560, 400
    x1, x2, y1, y2 = 150, 410, 140, 260   # glass block (top view): ray enters top face y1, exits bottom y2
    n, i = 1.5, 45
    r = math.degrees(math.asin(math.sin(math.radians(i)) / n))
    ex = 220
    ent = (ex, y1)
    ext = (ex + (y2 - y1) * math.tan(math.radians(r)), y2)
    L1 = 130
    src = (ent[0] - L1 * math.sin(math.radians(i)), y1 - L1 * math.cos(math.radians(i)))
    out = (ext[0] + L1 * math.sin(math.radians(i)), y2 + L1 * math.cos(math.radians(i)))
    b = rect(x1, y1, x2 - x1, y2 - y1, "#DCEBF3", BLUE, 2.2, 2) + t((x1 + x2) / 2 + 80, (y1 + y2) / 2 + 5, "زجاج", 14, BLUE)
    b += ln(ent[0], y1 - 90, ent[0], y1 + 70, MUT, 1.3, dash="5 4") + ln(ext[0], y2 - 70, ext[0], y2 + 90, MUT, 1.3, dash="5 4")
    b += t(ent[0] + 8, y1 - 80, "العمود المقام", 12, MUT, anchor="start")
    b += ln(*src, *ent, "#C8322F", 2.6, arrow=True) + ln(*ent, *ext, "#C8322F", 2.6) + ln(*ext, *out, "#C8322F", 2.6, arrow=True)
    # continuation of incident (for lateral shift)
    cont = (ent[0] + 170 * math.sin(math.radians(i)), y1 + 170 * math.cos(math.radians(i)))
    b += ln(*ent, *cont, "#C8322F", 1, dash="3 4")
    ra = 48
    b += path(f"M{ent[0]} {y1-ra} A{ra} {ra} 0 0 0 {ent[0]-ra*math.sin(math.radians(i)):.1f} {y1-ra*math.cos(math.radians(i)):.1f}", TER, 1.6)
    b += m(ent[0] - 16, y1 - 54, "i", 17, TER, anchor="end")
    b += path(f"M{ent[0]} {y1+ra} A{ra} {ra} 0 0 0 {ent[0]+ra*math.sin(math.radians(r)):.1f} {y1+ra*math.cos(math.radians(r)):.1f}", OLI, 1.6)
    b += m(ent[0] + 12, y1 + 64, "r", 17, OLI, anchor="start")
    for p in (0.25, 0.75):
        for A, B in ((src, ent), (ext, out)):
            px, py = A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p
            b += ln(px - 5, py - 5, px + 5, py + 5, INK, 1.8) + ln(px - 5, py + 5, px + 5, py - 5, INK, 1.8)
    b += t(src[0] - 4, src[1] - 10, "الشعاع الساقط", 13, "#C8322F")
    b += t(out[0] + 8, out[1] + 4, "الشعاع الخارج", 13, "#C8322F", anchor="start")
    b += t(30, 380, "× نقاط تُعلَّم على الشعاعين ثم يُزال القالب", 12, MUT, anchor="start")
    b += t(530, 380, "الشعاع الخارج يوازي الساقط مُزاحًا جانبيًّا", 12, MUT, anchor="end")
    b += m(470, 60, "n = sin i / sin r", 16, TER)
    svg("fig9-1", W, H, b, "تتبع شعاع خلال متوازي مستطيلات زجاجي")


for fn in (fig0_1, fig0_2, fig1_1, fig1_2, fig2_1, fig3_1, fig4_1, fig5_1, fig5_2, fig6_1, fig7_1, fig7_2, fig8_1, fig8_2, fig9_1):
    fn()
print("15 figures written to", os.path.normpath(OUT))
