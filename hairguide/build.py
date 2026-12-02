"""Builds the Hair Guide in Albanian and English: guide_sq.html / guide_en.html -> PDFs via pdf.js.

    python3 build.py && node pdf.js
"""
import html
import os

import art
import content as C

HERE = os.path.dirname(os.path.abspath(__file__))
E = html.escape

CSS = r"""
@page{size:6in 9in;margin:0}
:root{--ink:#111;--g1:#3a3a3a;--g2:#7a7a7a;--g3:#c9c9c9;--g4:#efefef;--g5:#f7f7f7}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:6in;height:9in;position:relative;overflow:hidden;page-break-after:always;padding:.6in .55in .62in;background:#fff}
.page:last-child{page-break-after:auto}
.dark{background:#0c0c0c;color:#fff}
h1,h2,h3,.serif,.num{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;letter-spacing:-.005em;font-variant-numeric:lining-nums}
h2{font-size:27pt;line-height:1.05;margin-bottom:8pt}
h3{font-size:14pt;margin:12pt 0 5pt}
p{font-size:9.6pt;line-height:1.55;margin-bottom:6pt}
.kicker{font-size:7pt;font-weight:600;letter-spacing:.28em;color:var(--g2);margin-bottom:9pt}
.lead{font-size:10.6pt;line-height:1.55;color:var(--g1)}
.rule{height:1px;background:var(--g3);margin:12pt 0}
.folio{position:absolute;left:.55in;right:.55in;bottom:.3in;display:flex;justify-content:space-between;font-size:6.5pt;letter-spacing:.2em;color:var(--g2)}
.dark .folio{color:#777}
/* cover */
.cover{padding:.7in .6in}
.cover .brand{font-size:8pt;letter-spacing:.42em;font-weight:600;color:#bbb}
.cover h1{font-size:50pt;line-height:.95;margin-top:.55in;font-weight:500}
.cover .sub{font-size:11.5pt;line-height:1.5;color:#bdbdbd;margin-top:14pt;max-width:4.1in}
.cover .faces{position:absolute;left:.5in;right:.5in;bottom:1.15in;display:flex;justify-content:space-between;align-items:flex-end;opacity:.85}
.cover .faces path,.cover .faces ellipse{fill:none!important;stroke:#e6e6e6!important}.cover .faces line,.cover .faces circle{display:none}
.cover .faces svg{height:1.25in;width:auto}
.cover .ed{position:absolute;left:.6in;bottom:.55in;font-size:7.5pt;letter-spacing:.3em;color:#8a8a8a}
.cover .line{position:absolute;left:.6in;right:.6in;bottom:.85in;height:1px;background:#333}
/* divider */
.divider{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:1.1in}
.divider .num{font:500 140pt/0.8 "Cormorant Garamond",Georgia,serif;font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1;color:#fff;margin-bottom:22pt}
.divider h2{font-size:34pt;margin-top:14pt;color:#fff}
.divider p{color:#9a9a9a;font-size:10.5pt;max-width:4in}
/* lists */
.nums{list-style:none;counter-reset:n}
.nums li{counter-increment:n;position:relative;padding-left:26pt;margin-bottom:8pt;font-size:9.6pt;line-height:1.5}
.nums li:before{content:counter(n,decimal-leading-zero);position:absolute;left:0;top:-1pt;font:600 12pt "Cormorant Garamond",Georgia,serif;color:var(--g2)}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10pt}
.box{border:1px solid var(--g3);border-radius:2pt;padding:10pt 11pt}
.box.fill{background:var(--g5);border-color:var(--g4)}
.box.black{background:#111;color:#fff;border:0}
.box b{display:block;font-size:8.6pt;letter-spacing:.06em;margin-bottom:3pt}
.box span,.box li{font-size:9pt;line-height:1.48;color:var(--g1)}
.box.black span{color:#cfcfcf}
.yn{display:grid;grid-template-columns:1fr 1fr;gap:9pt;margin-top:9pt}
.yn .col{padding:10pt 11pt;border-radius:2pt}
.yn .y{background:#111;color:#fff}
.yn .n{background:var(--g4)}
.yn h4{display:flex;align-items:center;gap:6pt;font-size:7.5pt;letter-spacing:.2em;font-weight:700;margin-bottom:6pt}
.yn ul{list-style:none}
.yn li{font-size:8.8pt;line-height:1.42;margin-bottom:4pt;padding-left:9pt;position:relative}
.yn li:before{content:"";position:absolute;left:0;top:6pt;width:4pt;height:1px;background:currentColor}
.yn .y li{color:#e6e6e6}
.yn p{font-size:8.8pt;line-height:1.45;margin:0}
.yn .y p{color:#e6e6e6}
/* face page */
.facehead{display:grid;grid-template-columns:1.85in 1fr;gap:16pt;align-items:center}
.facehead svg{width:1.85in;height:auto}
.tag{display:inline-block;font-size:7pt;font-weight:700;letter-spacing:.22em;border:1px solid var(--ink);padding:3pt 7pt;margin-bottom:8pt}
.meta{font-size:8.6pt;color:var(--g1);line-height:1.5}
.meta b{font-size:7pt;letter-spacing:.2em;display:block;color:var(--g2);margin:8pt 0 2pt}
.beard{margin-top:9pt;font-size:8.8pt;color:var(--g1);border-top:1px solid var(--g3);padding-top:8pt}
.beard b{font-size:7pt;letter-spacing:.2em;color:var(--g2);margin-right:6pt}
/* faces overview */
.faces7{display:grid;grid-template-columns:repeat(4,1fr);gap:12pt 8pt;margin-top:14pt}
.faces7 div{text-align:center;font-size:8pt;letter-spacing:.12em;font-weight:600}
.faces7 svg{width:100%;height:1.15in}
/* hair */
.tex{display:grid;grid-template-columns:repeat(4,1fr);gap:8pt;text-align:center;font-size:8pt;font-weight:600;letter-spacing:.08em}
.tex svg{width:100%;height:.85in;margin-bottom:3pt}
.thk{display:grid;grid-template-columns:repeat(3,1fr);gap:8pt;text-align:center;font-size:8pt;font-weight:600}
.thk svg{width:100%;height:.45in}
.scalp{display:grid;grid-template-columns:1fr 1fr;gap:7pt}
.scalp div{background:var(--g5);padding:8pt 9pt;font-size:8.4pt;line-height:1.4;color:var(--g1)}
.scalp b{display:block;color:var(--ink);font-size:8.6pt;margin-bottom:2pt}
.htype{border-top:1px solid var(--ink);padding:10pt 0 4pt}
.htype h3{margin:0 0 2pt;font-size:15pt}
.htype .goal{font-size:8.6pt;color:var(--g2);letter-spacing:.04em;margin-bottom:6pt}
.htype table{width:100%;border-collapse:collapse}
.htype td{font-size:8.6pt;line-height:1.42;padding:3pt 0;vertical-align:top;color:var(--g1)}
.htype td:first-child{width:1.05in;font-size:6.8pt;letter-spacing:.18em;font-weight:700;color:var(--ink);padding-top:4.5pt}
/* tables */
table.t{width:100%;border-collapse:collapse;margin-top:8pt}
table.t th{font-size:6.8pt;letter-spacing:.2em;text-align:left;padding:5pt 6pt;background:#111;color:#fff;font-weight:700}
table.t td{font-size:8.2pt;line-height:1.4;padding:6pt 6pt;border-bottom:1px solid var(--g3);vertical-align:top;color:var(--g1)}
table.t td:first-child{font-weight:600;color:var(--ink);width:1.05in}
/* products */
.pcard{display:grid;grid-template-columns:1.05in 1fr;gap:12pt;padding:12pt 0;border-top:1px solid var(--ink)}
.pcard:first-of-type{border-top:0;padding-top:0}
.pcard svg{width:1.05in;height:auto}
.pcard h3{margin:0 0 4pt;font-size:17pt}
.bars{display:flex;gap:12pt;margin-bottom:7pt}
.bar{flex:1;font-size:6.4pt;letter-spacing:.18em;font-weight:700;color:var(--g2)}
.bar i{display:block;height:3pt;background:var(--g4);margin-top:3pt;position:relative}
.bar i em{position:absolute;left:0;top:0;bottom:0;background:#111}
.kv{display:grid;grid-template-columns:.78in 1fr;gap:2pt 6pt}
.kv b{font-size:6.4pt;letter-spacing:.16em;color:var(--g2);padding-top:2pt}
.kv span{font-size:8.3pt;line-height:1.4;color:var(--g1)}
.chart{margin-top:10pt}
/* recipe */
.recipe .top{display:flex;justify-content:space-between;align-items:flex-start;gap:10pt}
.recipe .faceill svg{width:1.3in;height:auto}
.tools{display:flex;gap:8pt;margin:10pt 0}
.tools span{width:30pt;height:30pt;border:1px solid var(--g3);border-radius:50%;display:grid;place-items:center}
.prodline{background:#111;color:#fff;padding:9pt 11pt;font-size:9pt;margin:8pt 0 12pt}
.prodline b{font-size:6.8pt;letter-spacing:.22em;color:#9a9a9a;display:block;margin-bottom:2pt}
.steps{list-style:none;counter-reset:s}
.steps li{counter-increment:s;display:grid;grid-template-columns:28pt 1fr;align-items:start;padding:8pt 0;border-bottom:1px solid var(--g4);font-size:9.4pt;line-height:1.45}
.steps li:before{content:counter(s);width:20pt;height:20pt;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-size:8.5pt;font-weight:700}
.pjars{display:flex;gap:4pt;align-items:flex-end}
.pjars svg{width:.62in;height:auto}
/* match table */
.match td{font-size:7.9pt}
.quote{font:italic 500 15pt/1.35 "Cormorant Garamond",Georgia,serif;border-left:2px solid #111;padding-left:12pt;margin:14pt 0}
.disc{font-size:7pt;color:#8a8a8a;line-height:1.5;position:absolute;left:.6in;right:.6in;bottom:.55in}
.cta{display:inline-block;border:1px solid #fff;padding:10pt 18pt;font-size:8pt;letter-spacing:.3em;font-weight:600;margin-top:16pt}
"""

PROD_SVG = {p["key"]: p["pack"] for p in C.PRODUCTS}


class Book:
    def __init__(self, lang):
        self.L = lang
        self.pages = []

    def x(self, d):
        return E(d[self.L])

    def folio(self, dark=False):
        n = len(self.pages) + 1
        return f'<div class="folio"><span>{E(C.BRAND)} · {self.x(C.META["footer"]).upper()}</span><span>{n:02d}</span></div>'

    def add(self, inner, cls=""):
        self.pages.append(f'<section class="page {cls}">{inner}{self.folio()}</section>')

    # ------------------------------------------------------------ pages
    def cover(self):
        faces = "".join(art.face_svg(k, 120, guides=False) for k in ("oval", "round", "square", "heart", "diamond"))
        self.pages.append(f'''<section class="page dark cover">
<div class="brand">{E(C.BRAND)}</div>
<h1>{self.x(C.META["title"])}</h1>
<p class="sub">{self.x(C.META["sub"])}</p>
<div class="faces">{faces}</div>
<div class="line"></div>
<div class="ed">{self.x(C.META["edition"]).upper()} · SQ / EN</div>
</section>''')

    def why(self):
        W = C.WHY
        pts = "".join(f'<div class="box{" fill" if i % 3 == 0 else ""}"><b>{self.x(a)}</b><span>{self.x(b)}</span></div>' for i, (a, b) in enumerate(W["points"]))
        how = "".join(f"<li>{self.x(s)}</li>" for s in W["how"])
        self.add(f'''<div class="kicker">{self.x(W["kicker"])}</div>
<h2>{self.x(W["title"])}</h2>
<p class="lead">{self.x(W["lead"])}</p>
<div class="grid2" style="margin-top:12pt">{pts}</div>
<h3>{self.x(W["how_t"])}</h3><ol class="nums">{how}</ol>''')

    def contents(self):
        L = self.L
        items = [("01", C.FACE_INTRO["title"]), ("02", C.HAIR_INTRO["title"]), ("03", C.PROD_INTRO["title"]),
                 ("04", C.RECIPES_INTRO["title"]), ("05", C.BEARD["title"]), ("06", C.MISTAKES["title"]), ("07", C.BRANDS["title"])]
        rows = "".join(f'<div style="display:grid;grid-template-columns:.6in 1fr;align-items:baseline;padding:11pt 0;border-bottom:1px solid var(--g3)">'
                       f'<span class="serif" style="font-size:22pt;color:var(--g2)">{n}</span><span class="serif" style="font-size:16pt">{E(tt[L])}</span></div>'
                       for n, tt in items)
        self.add(f'<div class="kicker">{"PËRMBAJTJA" if L == "sq" else "CONTENTS"}</div><h2>{"Në këtë udhëzues" if L == "sq" else "In this guide"}</h2>'
                 f'<div style="margin-top:10pt">{rows}</div>')

    def divider(self, num, title, lead):
        self.add(f'<div class="num">{num}</div><h2>{self.x(title)}</h2><p>{self.x(lead)}</p>', "dark divider")

    def face_intro(self):
        F = C.FACE_INTRO
        steps = "".join(f"<li><b>{self.x(a)}.</b> {self.x(b)}</li>" for a, b in F["steps"])
        self.add(f'''<div class="kicker">{self.x(F["kicker"])}</div><h2>{self.x(F["title"])}</h2>
<p class="lead">{self.x(F["lead"])}</p>
<div style="display:grid;grid-template-columns:1.7in 1fr;gap:16pt;align-items:center;margin-top:10pt">
<div>{art.face_svg("oval", 160)}</div><ol class="nums">{steps}</ol></div>
<div class="box fill" style="margin-top:10pt"><span>{self.x(F["tip"])}</span></div>''')

    def faces_overview(self):
        L = self.L
        cells = "".join(f'<div>{art.face_svg(f["key"], 100, guides=False)}<br>{E(f["name"][L]).upper()}</div>' for f in C.FACES)
        self.add(f'<div class="kicker">{"7 FORMAT" if L == "sq" else "THE 7 SHAPES"}</div>'
                 f'<h2>{"Cila je ti?" if L == "sq" else "Which one are you?"}</h2><div class="faces7">{cells}</div>')

    def face_page(self, f):
        L = self.L
        lbl = dict(sq=("NJIHET", "QËLLIMI", "PRERJE PO", "PRERJE JO", "PRODUKTE PO", "PRODUKTE JO", "MJEKRA"),
                   en=("HOW TO SPOT IT", "THE GOAL", "CUTS: YES", "CUTS: NO", "PRODUCTS: YES", "PRODUCTS: NO", "BEARD"))[L]
        yes = "".join(f"<li>{self.x(s)}</li>" for s in f["yes"])
        no = "".join(f"<li>{self.x(s)}</li>" for s in f["no"])
        self.add(f'''<div class="facehead"><div>{art.face_svg(f["key"], 180)}</div>
<div><span class="tag">{"FYTYRË" if L == "sq" else "FACE SHAPE"}</span><h2 style="font-size:32pt">{self.x(f["name"])}</h2>
<div class="meta"><b>{lbl[0]}</b>{self.x(f["sign"])}<b>{lbl[1]}</b>{self.x(f["goal"])}</div></div></div>
<div class="yn"><div class="col y"><h4>{art.icon("check", 12, "#fff", 2.4)}{lbl[2]}</h4><ul>{yes}</ul></div>
<div class="col n"><h4>{art.icon("cross", 12, "#111", 2.4)}{lbl[3]}</h4><ul>{no}</ul></div></div>
<div class="yn"><div class="col y"><h4>{art.icon("check", 12, "#fff", 2.4)}{lbl[4]}</h4><p>{self.x(f["p_yes"])}</p></div>
<div class="col n"><h4>{art.icon("cross", 12, "#111", 2.4)}{lbl[5]}</h4><p>{self.x(f["p_no"])}</p></div></div>
<div class="beard"><b>{lbl[6]}</b>{self.x(f["beard"])}</div>''')

    def hair_intro(self):
        H = C.HAIR_INTRO
        tex = "".join(f"<div>{art.strands_svg(k, 80)}<br>{self.x(n).upper()}</div>" for k, n in H["texture"])
        thk = "".join(f"<div>{art.thickness_svg(k, 100)}<br>{self.x(n)}</div>" for k, n in H["thick"])
        sc = "".join(f"<div><b>{self.x(a)}</b>{self.x(b)}</div>" for a, b in H["scalp"])
        self.add(f'''<div class="kicker">{self.x(H["kicker"])}</div><h2>{self.x(H["title"])}</h2><p class="lead">{self.x(H["lead"])}</p>
<h3>{self.x(H["texture_t"])}</h3><div class="tex">{tex}</div>
<h3>{self.x(H["thick_t"])}</h3><div class="thk">{thk}</div><p style="font-size:8.4pt;color:var(--g1);margin-top:5pt">{self.x(H["thick_how"])}</p>
<h3>{self.x(H["scalp_t"])}</h3><div class="scalp">{sc}</div>''')

    def hair_types(self, items):
        L = self.L
        lb = dict(sq=("PO", "JO", "SHAMPO", "KONDICIONER"), en=("USE", "AVOID", "SHAMPOO", "CONDITIONER"))[L]
        blocks = "".join(f'''<div class="htype"><h3>{self.x(h["name"])}</h3><div class="goal">{self.x(h["goal"])}</div>
<table><tr><td>{lb[0]}</td><td>{self.x(h["yes"])}</td></tr><tr><td>{lb[1]}</td><td>{self.x(h["no"])}</td></tr>
<tr><td>{lb[2]}</td><td>{self.x(h["shampoo"])}</td></tr><tr><td>{lb[3]}</td><td>{self.x(h["cond"])}</td></tr></table></div>''' for h in items)
        self.add(f'<div class="kicker">{"SIPAS FLOKËVE" if L == "sq" else "BY HAIR TYPE"}</div>{blocks}')

    def shampoo(self):
        S = C.SHAMPOO
        L = self.L
        rows = "".join(f"<tr><td>{self.x(a)}</td><td>{self.x(b)}</td><td>{self.x(c)}</td></tr>" for a, b, c in S["rows"])
        hd = dict(sq=("NËSE KE", "ZGJIDH", "SHMANG"), en=("IF YOU HAVE", "CHOOSE", "AVOID"))[L]
        self.add(f'''<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div class="kicker">{self.x(S["kicker"])}</div>
<h2>{self.x(S["title"])}</h2></div><div>{art.product_svg("shampoo", 70, "SHAMPOO")}</div></div>
<table class="t"><tr><th>{hd[0]}</th><th>{hd[1]}</th><th>{hd[2]}</th></tr>{rows}</table>''')
        how = "".join(f"<li>{self.x(s)}</li>" for s in S["how"])
        self.how_wash = (f'<h3>{self.x(S["how_t"])}</h3><ol class="nums">{how}</ol>'
                         f'<div class="box fill" style="margin-top:6pt"><span>{self.x(S["note"])}</span></div>')

    def conditioner(self):
        K = C.COND
        L = self.L
        rows = "".join(f"<tr><td>{self.x(a)}</td><td>{self.x(b)}</td><td>{self.x(c)}</td></tr>" for a, b, c in K["rows"])
        hd = dict(sq=("NËSE KE", "ZGJIDH", "SHMANG"), en=("IF YOU HAVE", "CHOOSE", "AVOID"))[L]
        how = "".join(f"<li>{self.x(s)}</li>" for s in K["how"])
        self.add(f'''<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div class="kicker">{self.x(K["kicker"])}</div>
<h2>{self.x(K["title"])}</h2></div><div>{art.product_svg("conditioner", 70, "COND.")}</div></div>
<p class="lead" style="font-size:9.6pt">{self.x(K["lead"])}</p>
<table class="t"><tr><th>{hd[0]}</th><th>{hd[1]}</th><th>{hd[2]}</th></tr>{rows}</table>
<ol class="nums" style="margin-top:10pt">{how}</ol>''')
        self.add(self.how_wash)

    def prod_intro(self):
        P = C.PROD_INTRO
        pts = [(self.x(p["short"]), p["hold"], p["shine"], p.get("side", "r")) for p in C.PRODUCTS]
        chart = art.axes_labels(art.hold_shine_svg(pts).replace("</svg>", ""), self.x(P["hold"]), self.x(P["shine"]), self.x(P["low"]), self.x(P["high"]))
        self.add(f'''<div class="kicker">{self.x(P["kicker"])}</div><h2>{self.x(P["title"])}</h2><p class="lead">{self.x(P["lead"])}</p>
<div class="chart">{chart}</div>''')

    def prod_cards(self, items):
        P = C.PROD_INTRO
        cards = ""
        for p in items:
            kv = "".join(f"<b>{self.x(P[k]).upper()}</b><span>{self.x(p[k])}</span>" for k in ("best", "avoid", "pros", "cons", "how", "amount"))
            cards += f'''<div class="pcard"><div>{art.product_svg(p["key"], 100, p["pack"])}</div><div><h3>{self.x(p["name"])}</h3>
<div class="bars"><div class="bar">{self.x(P["hold"])}<i><em style="width:{p["hold"] * 100:.0f}%"></em></i></div>
<div class="bar">{self.x(P["shine"])}<i><em style="width:{p["shine"] * 100:.0f}%"></em></i></div></div>
<div class="kv">{kv}</div></div></div>'''
        self.add(cards)

    def rules(self):
        R = C.RULES
        items = "".join(f'<div style="display:grid;grid-template-columns:.5in 1fr;padding:10pt 0;border-bottom:1px solid var(--g3)">'
                        f'<span class="serif" style="font-size:24pt;line-height:1">{i + 1}</span><div><b style="font-size:10.5pt">{self.x(a)}</b>'
                        f'<p style="margin:2pt 0 0;color:var(--g1)">{self.x(b)}</p></div></div>' for i, (a, b) in enumerate(R["items"]))
        self.add(f'<div class="kicker">{self.x(R["kicker"])}</div><h2>{self.x(R["title"])}</h2><div style="margin-top:6pt">{items}</div>')

    def match(self):
        L = self.L
        rows = "".join(f"<tr><td>{self.x(f['name'])}</td><td>{self.x(f['yes'][0])}, {self.x(f['yes'][1]).lower()}</td><td>{self.x(f['p_yes']).split('.')[0]}.</td></tr>"
                       for f in C.FACES)
        hd = dict(sq=("FYTYRA", "PRERJET", "PRODUKTI"), en=("FACE", "CUTS", "PRODUCT"))[L]
        self.add(f'<div class="kicker">{"PËRMBLEDHJE" if L == "sq" else "AT A GLANCE"}</div>'
                 f'<h2>{"Fytyra × stili × produkti" if L == "sq" else "Face × style × product"}</h2>'
                 f'<table class="t match"><tr><th>{hd[0]}</th><th>{hd[1]}</th><th>{hd[2]}</th></tr>{rows}</table>')

    def recipe(self, r):
        L = self.L
        tools = "".join(f"<span>{art.icon(k, 16)}</span>" for k in r["tools"])
        steps = "".join(f"<li><span>{self.x(s)}</span></li>" for s in r["steps"])
        jars = "".join(art.product_svg(k, 60, PROD_SVG.get(k, lab)) for k, lab in r["jars"])
        self.add(f'''<div class="recipe"><div class="top"><div><div class="kicker">{"RECETË" if L == "sq" else "RECIPE"}</div>
<h2 style="font-size:31pt">{self.x(r["name"])}</h2><p style="color:var(--g1);font-size:8.8pt">{self.x(r["for_"])}</p>
<div class="tools">{tools}</div></div><div class="pjars">{jars}</div></div>
<div class="prodline"><b>{"PRODUKTET" if L == "sq" else "PRODUCTS"}</b>{self.x(r["products"])}</div>
<ol class="steps">{steps}</ol><div class="quote">{self.x(r["tip"])}</div></div>''')

    def beard(self):
        B = C.BEARD
        items = "".join(f'<div class="box{" black" if i == 1 else ""}" style="margin-bottom:8pt"><b>{self.x(a)}</b><span>{self.x(b)}</span></div>'
                        for i, (a, b) in enumerate(B["items"]))
        self.add(f'''<div class="kicker">{self.x(B["kicker"])}</div><h2>{self.x(B["title"])}</h2>
<div style="display:flex;gap:6pt;margin:8pt 0 12pt">{art.product_svg("shampoo", 70, "WASH")}{art.product_svg("tonic", 70, "OIL")}{art.product_svg("wax", 70, "BALM")}</div>
{items}<div class="quote">{self.x(B["tip"])}</div>''')

    def mistakes(self):
        M = C.MISTAKES
        items = "".join(f'<div style="display:grid;grid-template-columns:.42in 1fr;padding:7.5pt 0;border-bottom:1px solid var(--g4);align-items:baseline">'
                        f'<span class="serif" style="font-size:15pt;color:var(--g2)">{i + 1:02d}</span><span style="font-size:9.6pt">{self.x(m)}</span></div>'
                        for i, m in enumerate(M["items"]))
        self.add(f'<div class="kicker">{self.x(M["kicker"])}</div><h2>{self.x(M["title"])}</h2><div style="margin-top:4pt">{items}</div>')

    def brands(self):
        B = C.BRANDS
        rows = "".join(f"<tr><td>{E(n)}</td><td>{self.x(d)}</td></tr>" for n, d in B["rows"])
        L = self.L
        self.add(f'''<div class="kicker">{self.x(B["kicker"])}</div><h2>{self.x(B["title"])}</h2><p class="lead" style="font-size:9.4pt">{self.x(B["lead"])}</p>
<table class="t"><tr><th>{"MARKA" if L == "sq" else "BRAND"}</th><th>{"NJIHET PËR" if L == "sq" else "KNOWN FOR"}</th></tr>{rows}</table>
<p style="font-size:7.4pt;color:var(--g2);margin-top:10pt">{self.x(B["note"])}</p>''')

    def maint(self):
        M = C.MAINT
        rows = "".join(f'<div style="display:flex;justify-content:space-between;padding:12pt 0;border-bottom:1px solid var(--g3)">'
                       f'<span style="font-size:10.5pt">{self.x(a)}</span><span class="serif" style="font-size:15pt">{self.x(b)}</span></div>' for a, b in M["rows"])
        self.add(f'<div class="kicker">{self.x(M["kicker"])}</div><h2>{self.x(M["title"])}</h2><div style="margin-top:6pt">{rows}</div>'
                 f'<div style="display:flex;justify-content:center;margin-top:26pt;opacity:.9">{art.icon("scissors", 40, "#111", 1.2)}</div>')

    def back(self):
        B = C.BACK
        self.pages.append(f'''<section class="page dark" style="padding:.8in .6in">
<div class="cover" style="padding:0"><div class="brand">{E(C.BRAND)}</div></div>
<h2 style="font-size:32pt;margin-top:1.3in">{self.x(B["title"])}</h2>
<p style="color:#aaa;font-size:10.5pt;max-width:4.1in">{self.x(B["lead"])}</p>
<div class="cta">{self.x(B["cta"]).upper()}</div>
<p style="margin-top:12pt;color:#ddd;font-size:10pt;letter-spacing:.1em">{E(C.HANDLE)}</p>
<p class="disc">{self.x(B["disc"])}</p></section>''')

    def build(self):
        self.cover()
        self.why()
        self.contents()
        self.divider("01", C.FACE_INTRO["title"], C.FACE_INTRO["lead"])
        self.face_intro()
        self.faces_overview()
        for f in C.FACES:
            self.face_page(f)
        self.match()
        self.divider("02", C.HAIR_INTRO["title"], C.HAIR_INTRO["lead"])
        self.hair_intro()
        self.hair_types(C.HAIR_TYPES[:3])
        self.hair_types(C.HAIR_TYPES[3:])
        self.shampoo()
        self.conditioner()
        self.divider("03", C.PROD_INTRO["title"], C.PROD_INTRO["lead"])
        self.prod_intro()
        for i in range(0, len(C.PRODUCTS), 2):
            self.prod_cards(C.PRODUCTS[i:i + 2])
        self.rules()
        self.divider("04", C.RECIPES_INTRO["title"], C.RECIPES_INTRO["lead"])
        for r in C.RECIPES:
            self.recipe(r)
        self.beard()
        self.mistakes()
        self.brands()
        self.maint()
        self.back()
        doc = (f'<!doctype html><html lang="{self.L}"><head><meta charset="utf-8"><title>{self.x(C.META["title"])}</title>'
               '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
               f'<style>{CSS}</style></head><body>{"".join(self.pages)}</body></html>')
        open(os.path.join(HERE, f"guide_{self.L}.html"), "w", encoding="utf-8").write(doc)
        return len(self.pages)


if __name__ == "__main__":
    for lang in ("sq", "en"):
        print(lang, Book(lang).build(), "pages")
