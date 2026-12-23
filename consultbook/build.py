"""Barber Luka — interactive consultation eBook (SQ + EN).

The reader taps their answers; internal PDF links lead to the page with their personal answer.
All answers come from data.json, produced by the Barber Luka recommendation engine (dump.ts).

    (cd ../barber-luka-platform && npx tsx ../consultbook/dump.ts && mv data.json ../consultbook/)
    python3 build.py && node pdf.js
"""
import html
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "hairguide"))
import art  # noqa: E402

E = html.escape
D = json.load(open(os.path.join(HERE, "data.json")))
KB = D["kb"]
CUT = {c["id"]: c for c in KB["haircuts"]}
BEARD = {b["id"]: b for b in KB["beards"]}
PROD = {p["id"]: p for p in KB["products"]}
FACEINFO = {f["id"]: f for f in KB["faces"]}
HAIRINFO = {h["id"]: h for h in KB["hairTypes"]}
FACES = ["oval", "round", "square", "rectangle", "heart", "diamond"]
HAIRS = ["straight", "wavy", "curly", "coily"]
ART_FACE = {"rectangle": "oblong"}

T = {
    "sq": dict(
        brand="BARBER LUKA", folio="KONSULTA PERSONALE", title="Konsulta<br>jote<br><i>personale.</i>",
        sub="Përgjigju katër pyetjeve. Libri të çon te prerja, produktet, larja dhe mjekra që të përshtaten ty — me arsyen pas çdo zgjedhjeje.",
        ed="FLOKË · FYTYRË · PRODUKTE · MJEKËR",
        how_k="SI FUNKSIONON", how_t="Prek përgjigjen tënde.",
        how=["Çdo pyetje ka përgjigje që mund t'i prekësh. Prek atë që të përshkruan dhe libri të çon te faqja jote.",
             "Nuk ke pse ta lexosh të gjithë librin: rruga jote është rreth 8 faqe.",
             "Çdo faqe ka butonin <b>‹ Kthehu</b> nëse do të ndryshosh një përgjigje.",
             "Nëse lexuesi yt nuk i hap lidhjet, ndiq numrat e faqeve te çdo përgjigje."],
        steps=["Forma e fytyrës", "Lloji i flokëve", "Lëkura e kokës", "Mjekra"],
        trust_k="PSE MUND T'I BESOSH", trust="Përgjigjet nuk janë shkruar me hamendje. Çdo kombinim fytyre dhe flokësh është llogaritur nga motori i rekomandimeve të Barber Luka, mbi një bazë të dhënash me prerje, mjekra dhe produkte. Pesha: forma e fytyrës 28%, lloji i flokëve 22%, pamja që kërkon 14%, dendësia 12%, koha e stilimit 9%, mirëmbajtja 9%, trashësia 6%. Stilet që nuk funksionojnë me flokët e tu përjashtohen, nuk renditen.",
        start="FILLO KONSULTËN  →",
        q="PYETJA", q1="Çfarë forme ka fytyra jote?", q1_how="Si ta gjesh: tërhiqi flokët prapa, qëndro drejt para pasqyrës, dhe krahaso katër gjëra:",
        q1_steps=["Gjerësinë e ballit", "Gjerësinë te mollëzat", "Gjerësinë e nofullës", "Gjatësinë e fytyrës nga balli te mjekra"],
        q1_tip="Nuk je i sigurt mes dy formave? Zgjidh atë që të duket më afër; faqja jote të thotë edhe çfarë t'i shmangësh.",
        q2="Si janë flokët e tu?", q2_how="Shiko flokët kur thahen vetë, pa produkt dhe pa fën.",
        your_face="FYTYRA JOTE", back="‹ Kthehu", page="faqe",
        hair_hint={"straight": "bien rrafsh, pa formë", "wavy": "formë S e lehtë", "curly": "unaza të qarta", "coily": "spirale shumë të ngushta"},
        res_k="PËRGJIGJA JOTE", lanes={"pro": "PROFESIONALE", "modern": "MODERNE", "minimal": "MINIMALE"},
        lane_d={"pro": "Për punë, zyrë, pamje e rregullt.", "modern": "Me strukturë dhe karakter.", "minimal": "Pothuajse pa stilim në mëngjes."},
        match="përputhje", length="Gjatësia", barber_every="Berberi", styling="Stilimi", minutes="min", weeks="javë", product="Produkti", none_needed="Asnjë produkt i nevojshëm",
        alt="Alternativë", details="Detajet dhe çfarë t'i thuash berberit →",
        show="THUAJI BERBERIT", steps_t="SI TA STILOSH", why="PSE", care="KUJDES",
        thin_k="NËSE FLOKËT E TU JANË TË HOLLË OSE TË RRALLË", thin="Motori ndryshon zgjedhjen kur dendësia është e ulët dhe fija e hollë. Për ty:",
        avoid="SHMANG", next_q3="Hapi tjetër: larja dhe lëkura e kokës  →",
        q3="Si është lëkura e kokës?", q3_how="Mendo si ndihet dhe si duket 24 orë pas larjes.",
        scalp={"normal": ("Normale", "as yndyrë, as thatësi"), "oily": ("Me yndyrë", "flokët duken të yndyrshëm brenda 1 dite"),
               "dry": ("E thatë", "shtrëngohet, kruhet, flokët duken të thatë"), "sensitive": ("E ndjeshme", "skuqet ose djeg lehtë me produkte"),
               "dandruff": ("Kam zbokth", "lëkurë që zhvishet, pika të bardha")},
        wash_k="LARJA JOTE", shampoo="SHAMPOJA JOTE", amount="Sasia", how_apply="Si", freq_t="SA SHPESH DHE ÇFARË KONDICIONERI",
        hair_col="Flokët", freq_col="Larja", cond_col="Kondicioner", fine_note="Nëse fija është e hollë:",
        freq={"oily": "çdo ditë ose çdo 2 ditë", "low": "1–2 herë në javë", "mid": "2–3 herë në javë"},
        short_note="Flokë nën 1 cm: zakonisht mjafton shampoja, kondicioneri nuk është i nevojshëm.",
        wash_rules=["Shampoja shkon te lëkura e kokës, jo te majat.", "Masazho me majat e gishtave, jo me thonj.", "Kondicioneri shkon nga mesi te majat, jo te lëkura.", "Ujë i vakët, jo shumë i nxehtë."],
        derm="Nëse zbokthi, kruajtja ose skuqja vazhdojnë pavarësisht trajtimit, konsultohu me dermatologun.",
        next_q4="Hapi i fundit: mjekra  →",
        q4="Si rritet mjekra jote?", q4_how="Lëre 7–10 ditë pa e rruar dhe shiko.",
        bd={"none": ("Nuk rritet / rruhem", "kalo te përmbledhja"), "patchy": ("Me zona bosh", "faqe ose mjekër jo të plota"),
            "low": ("E rrallë", "e plotë, por duket lëkura"), "medium": ("Mesatare", "e plotë, pak lëkurë duket"), "high": ("E dendur", "e plotë, lëkura nuk duket")},
        beard_k="MJEKRA JOTE", beard_how="Gjej rreshtin me formën e fytyrës tënde.", face_col="Fytyra", easy_col="E lehtë (pak mirëmbajtje)", full_col="Më e plotë",
        long_ok="Mund të provosh edhe <b>Full beard</b> (mjekër e gjatë): përshtatet me fytyrat", beard_routine="KUJDESI I MJEKRËS",
        not_full="Me zona bosh, stilet e plota dhe me vija të forta i bëjnë boshllëqet më të dukshme. Motori nuk t'i rekomandon.",
        fin_k="PËRMBLEDHJA", fin_t="Tani e ke përgjigjen tënde.",
        fin=["Prerja: faqja jote e përgjigjes, me tri rrugët. Zgjidh njërën dhe tregoja berberit faqen e detajeve.",
             "Larja: shampoja dhe kondicioneri për lëkurën dhe flokët e tu.", "Mjekra: rreshti i fytyrës tënde."],
        fin_rules_k="RREGULLAT QË VLEJNË PËR TË GJITHË", fin_rules=["Produkti sa një bizele: shto më shumë vetëm nëse duhet.", "Produkti në flokë të thatë, përveç kremit, xhelit dhe salt spray.", "Mos fli me shumë produkt në flokë.", "Prerja mbahet në formë vetëm me vizita të rregullta te berberi."],
        method_k="METODA DHE BURIMET", method=[
            "Rekomandimet për prerjet, mjekrën dhe produktet e stilimit janë këshilla profesionale berberie nga praktika e Barber Luka, jo fakte shkencore.",
            "Këshillat për larjen dhe zbokthin ndjekin udhëzimet e përgjithshme dermatologjike (p.sh. American Academy of Dermatology, aad.org). Përbërësit aktivë kundër zbokthit janë ata që shkruhen në paketimin e produktit.",
            "Ky libër nuk zëvendëson mjekun. Për rënie flokësh, plagë, skuqje ose kruajtje që nuk ikën, shko te dermatologu.",
            "Markat përmenden vetëm si shembuj; zgjidh produktin sipas llojit, jo sipas markës."],
        contact="Pyetje? Instagram @barber_luka__", see_photo="SHIKO FOTON", photo_k="SHEMBULL FOTO", every="Te berberi çdo",
    ),
    "en": dict(
        brand="BARBER LUKA", folio="PERSONAL CONSULTATION", title="Your<br>personal<br><i>consultation.</i>",
        sub="Answer four questions. The book takes you to the haircut, products, washing routine and beard that suit you — with the reason behind every choice.",
        ed="HAIR · FACE · PRODUCTS · BEARD",
        how_k="HOW IT WORKS", how_t="Tap your answer.",
        how=["Every question has answers you can tap. Tap the one that describes you and the book takes you to your page.",
             "You don't need to read the whole book: your path is about 8 pages.",
             "Every page has a <b>‹ Back</b> button if you want to change an answer.",
             "If your reader doesn't open links, follow the page numbers shown with each answer."],
        steps=["Face shape", "Hair type", "Scalp", "Beard"],
        trust_k="WHY YOU CAN TRUST IT", trust="The answers are not guesses. Every face and hair combination was calculated by the Barber Luka recommendation engine, from a database of haircuts, beards and products. Weights: face shape 28%, hair type 22%, the look you want 14%, density 12%, styling time 9%, maintenance 9%, thickness 6%. Styles that don't work with your hair are excluded, not just ranked lower.",
        start="START THE CONSULTATION  →",
        q="QUESTION", q1="What shape is your face?", q1_how="How to tell: pull your hair back, stand straight in front of a mirror, and compare four things:",
        q1_steps=["Forehead width", "Width at the cheekbones", "Jaw width", "Face length from forehead to chin"],
        q1_tip="Not sure between two shapes? Pick the closer one; your page also tells you what to avoid.",
        q2="What is your hair like?", q2_how="Look at your hair when it dries on its own, with no product and no blow-dryer.",
        your_face="YOUR FACE", back="‹ Back", page="page",
        hair_hint={"straight": "falls flat, no shape", "wavy": "a loose S shape", "curly": "clear ringlets", "coily": "very tight spirals"},
        res_k="YOUR ANSWER", lanes={"pro": "PROFESSIONAL", "modern": "MODERN", "minimal": "MINIMAL"},
        lane_d={"pro": "For work, the office, a neat look.", "modern": "Textured, with character.", "minimal": "Almost no styling in the morning."},
        match="match", length="Length", barber_every="Barber", styling="Styling", minutes="min", weeks="weeks", product="Product", none_needed="No product needed",
        alt="Alternative", details="Details and what to tell your barber →",
        show="TELL YOUR BARBER", steps_t="HOW TO STYLE IT", why="WHY", care="NOTE",
        thin_k="IF YOUR HAIR IS FINE OR THIN", thin="The engine changes its choice when density is low and strands are fine. For you:",
        avoid="AVOID", next_q3="Next step: washing and your scalp  →",
        q3="What is your scalp like?", q3_how="Think about how it feels and looks 24 hours after washing.",
        scalp={"normal": ("Normal", "neither oily nor dry"), "oily": ("Oily", "hair looks greasy within a day"),
               "dry": ("Dry", "tight, itchy, hair looks dry"), "sensitive": ("Sensitive", "reddens or stings easily with products"),
               "dandruff": ("I have dandruff", "flaking, white specks")},
        wash_k="YOUR WASH ROUTINE", shampoo="YOUR SHAMPOO", amount="Amount", how_apply="How", freq_t="HOW OFTEN AND WHICH CONDITIONER",
        hair_col="Hair", freq_col="Wash", cond_col="Conditioner", fine_note="If your strands are fine:",
        freq={"oily": "daily or every 2 days", "low": "1–2 times a week", "mid": "2–3 times a week"},
        short_note="Hair under 1 cm: shampoo is usually enough, conditioner isn't needed.",
        wash_rules=["Shampoo goes on the scalp, not the ends.", "Massage with your fingertips, not your nails.", "Conditioner goes on mid-lengths to ends, not the scalp.", "Lukewarm water, not very hot."],
        derm="If dandruff, itching or redness continues despite treatment, see a dermatologist.",
        next_q4="Last step: your beard  →",
        q4="How does your beard grow?", q4_how="Leave it 7–10 days without shaving and look.",
        bd={"none": ("Doesn't grow / I shave", "go to the summary"), "patchy": ("Patchy", "cheeks or chin not full"),
            "low": ("Light", "full, but skin shows"), "medium": ("Medium", "full, a little skin shows"), "high": ("Dense", "full, no skin shows")},
        beard_k="YOUR BEARD", beard_how="Find the row with your face shape.", face_col="Face", easy_col="Easy (low upkeep)", full_col="Fuller",
        long_ok="You can also try a <b>Full beard</b> (longer beard): it suits", beard_routine="BEARD CARE",
        not_full="With patches, full styles and hard lines make the gaps more visible. The engine doesn't recommend them.",
        fin_k="SUMMARY", fin_t="You now have your answer.",
        fin=["Haircut: your answer page, with three routes. Choose one and show your barber the details page.",
             "Washing: the shampoo and conditioner for your scalp and hair.", "Beard: the row for your face shape."],
        fin_rules_k="RULES FOR EVERYONE", fin_rules=["Pea-sized product: add more only if needed.", "Product on dry hair, except cream, gel and salt spray.", "Don't sleep with a lot of product in.", "A cut only keeps its shape with regular barber visits."],
        method_k="METHOD AND SOURCES", method=[
            "Haircut, beard and styling-product recommendations are professional barbering advice from Barber Luka's practice, not scientific facts.",
            "Washing and dandruff advice follows general dermatology guidance (e.g. the American Academy of Dermatology, aad.org). Active anti-dandruff ingredients are those listed on the product pack.",
            "This book does not replace a doctor. For hair loss, sores, redness or itching that won't go away, see a dermatologist.",
            "Brands are mentioned as examples only; choose by product type, not by brand."],
        contact="Questions? Instagram @barber_luka__", see_photo="SEE PHOTO", photo_k="EXAMPLE PHOTO", every="Barber every",
    ),
}

CSS = r"""
@page{size:6in 9in;margin:0}
:root{--ink:#111;--g1:#3a3a3a;--g2:#7a7a7a;--g3:#c9c9c9;--g4:#ececec;--g5:#f6f6f6}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.page{width:6in;height:9in;position:relative;overflow:hidden;page-break-after:always;padding:.55in .5in .6in;background:#fff}
.page:last-child{page-break-after:auto}
.dark{background:#0c0c0c;color:#fff}
h1,h2,h3,.serif{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;letter-spacing:-.005em;font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1}
h2{font-size:26pt;line-height:1.05;margin-bottom:8pt}
p{font-size:9.4pt;line-height:1.55;margin-bottom:6pt}
.k{font-size:6.8pt;font-weight:600;letter-spacing:.28em;color:var(--g2);margin-bottom:7pt}
.lead{font-size:10pt;line-height:1.55;color:var(--g1)}
.folio{position:absolute;left:.5in;right:.5in;bottom:.28in;display:flex;justify-content:space-between;font-size:6.3pt;letter-spacing:.2em;color:var(--g2)}
.dark .folio{color:#777}
.back{position:absolute;top:.25in;right:.5in;font-size:7pt;letter-spacing:.14em;color:var(--g2);border:1px solid var(--g3);padding:3pt 7pt;border-radius:10pt}
.cover{padding:.7in .6in}
.cover .brand{font-size:8pt;letter-spacing:.42em;font-weight:600;color:#bbb}
.cover h1{font-size:52pt;line-height:.95;margin-top:.6in;font-weight:500}
.cover h1 i{color:#9a9a9a}
.cover .sub{font-size:11pt;line-height:1.5;color:#bdbdbd;margin-top:16pt;max-width:4.1in}
.cover .faces{position:absolute;left:.5in;right:.5in;bottom:1.15in;display:flex;justify-content:space-between;align-items:flex-end;opacity:.85}
.cover .faces path,.cover .faces ellipse{fill:none!important;stroke:#e6e6e6!important}.cover .faces line,.cover .faces circle{display:none}
.cover .faces svg{height:1.2in;width:auto}
.cover .ed{position:absolute;left:.6in;bottom:.55in;font-size:7.3pt;letter-spacing:.3em;color:#8a8a8a}
.cover .line{position:absolute;left:.6in;right:.6in;bottom:.85in;height:1px;background:#333}
.btn{display:inline-block;background:#111;color:#fff;font-size:7.6pt;font-weight:600;letter-spacing:.2em;padding:9pt 14pt;border-radius:1pt}
.dark .btn{background:#fff;color:#111}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6pt;margin:14pt 0}
.steps div{border-top:1.5px solid var(--ink);padding-top:6pt;font-size:8pt;font-weight:600}
.steps div span{display:block;font:600 18pt "Cormorant Garamond",serif;color:var(--g3);font-feature-settings:"lnum" 1}
.nums{list-style:none;counter-reset:n}
.nums li{counter-increment:n;position:relative;padding-left:22pt;margin-bottom:6pt;font-size:9.2pt;line-height:1.5}
.nums li:before{content:counter(n,decimal-leading-zero);position:absolute;left:0;top:-1pt;font:600 11.5pt "Cormorant Garamond",Georgia,serif;color:var(--g2)}
.box{border:1px solid var(--g3);border-radius:2pt;padding:9pt 10pt}
.box.fill{background:var(--g5);border-color:var(--g4)}
.box.black{background:#111;color:#fff;border:0}
.choices{display:grid;gap:7pt}
.c2{grid-template-columns:1fr 1fr}.c3{grid-template-columns:1fr 1fr 1fr}
.choice{display:block;border:1px solid var(--g3);border-radius:3pt;padding:8pt;text-align:center;position:relative}
.choice:hover{border-color:#111}
.choice svg{display:block;margin:0 auto 4pt;height:1.15in;width:auto}
.choice b{display:block;font:600 14pt "Cormorant Garamond",serif}
.choice small{display:block;font-size:7.2pt;color:var(--g2);line-height:1.35;margin-top:2pt}
.choice .pg{position:absolute;top:5pt;right:7pt;font-size:6.2pt;letter-spacing:.12em;color:var(--g2)}
.choice.row{text-align:left;padding:9pt 11pt;display:flex;justify-content:space-between;align-items:center}
.choice.row b{font-size:15pt}.choice.row .pg{position:static}
.lane{border-top:1.5px solid var(--ink);padding:8pt 0 9pt;display:grid;grid-template-columns:1.05in 1fr;gap:10pt}
.lane .lk{font-size:6.6pt;font-weight:600;letter-spacing:.22em}
.lane .ld{font-size:7.4pt;color:var(--g2);line-height:1.35;margin-top:3pt}
.lane .sc{font:600 22pt "Cormorant Garamond",serif;color:var(--g3);margin-top:4pt;font-feature-settings:"lnum" 1}
.lane .sc small{font:500 6.5pt Inter,sans-serif;letter-spacing:.14em;color:var(--g2)}
.lane h3{font-size:19pt;line-height:1}
.lane .desc{font-size:8.4pt;color:var(--g1);margin:3pt 0 5pt;line-height:1.45}
.meta{display:grid;grid-template-columns:1.5fr .8fr .8fr;gap:6pt;font-size:7.6pt;border-top:1px solid var(--g4);border-bottom:1px solid var(--g4);padding:4pt 0;margin-bottom:5pt}
.meta span{display:block;color:var(--g2);font-size:6.4pt;letter-spacing:.1em}
.reasons{font-size:7.9pt;line-height:1.45;color:var(--g1);padding-left:10pt}
.prod{font-size:7.9pt;margin-top:4pt}.prod b{font-weight:600}
.more{display:block;margin-top:10pt;font-size:7.8pt;font-weight:600;letter-spacing:.06em;border-bottom:1px solid #111;padding-bottom:2pt;width:max-content}
.dl{margin-bottom:9pt}.dl h3{font-size:15pt;margin-bottom:2pt}
.dl .bn{background:#111;color:#fff;padding:7pt 9pt;font-size:8pt;line-height:1.45;border-radius:2pt;margin:4pt 0}
.dl .bn i{display:block;font-style:normal;font-size:6.2pt;letter-spacing:.22em;color:#9a9a9a;margin-bottom:2pt}
.dl ol{font-size:7.9pt;line-height:1.45;padding-left:13pt;color:var(--g1)}
.dl .cv{font-size:7.6pt;color:var(--g2);margin-top:3pt;line-height:1.4}
table{width:100%;border-collapse:collapse;font-size:8pt}
th{text-align:left;font-size:6.4pt;letter-spacing:.16em;color:var(--g2);font-weight:600;padding:5pt 4pt;border-bottom:1.5px solid #111}
td{padding:6pt 4pt;border-bottom:1px solid var(--g4);vertical-align:top;line-height:1.35}
td b{font-weight:600}
.next{position:absolute;left:.5in;right:.5in;bottom:.6in}
.next a{display:block;background:#111;color:#fff;text-align:center;font-size:7.8pt;font-weight:600;letter-spacing:.16em;padding:10pt}
.mini{display:flex;gap:10pt;align-items:center;margin-bottom:10pt}
.mini svg{height:.85in;width:auto}
.dlrow{display:grid;grid-template-columns:1fr .95in;gap:9pt}
.thumb{display:block}.thumb img{width:.95in;height:.95in;object-fit:cover;border-radius:2pt;border:1px solid var(--g4)}
.thumb small{display:block;font-size:6pt;letter-spacing:.12em;color:var(--g2);margin-top:2pt;text-align:center}
.ph{padding:0}.ph img{width:6in;height:6in;object-fit:cover;display:block}
.ph .cap{padding:.22in .5in 0}.ph .cap h2{font-size:26pt;margin:0 0 3pt}
.ph .tag{display:inline-block;background:#111;color:#fff;font-size:6.6pt;font-weight:600;letter-spacing:.2em;padding:3pt 7pt;margin-bottom:6pt}
.ph ul{font-size:8.2pt;line-height:1.5;color:var(--g1);padding-left:12pt}
"""


PHOTOS = os.path.join(HERE, "photos")


def photo(key):
    for ext in ("png", "jpg", "jpeg", "webp"):
        p = os.path.join(PHOTOS, f"{key}.{ext}")
        if os.path.exists(p):
            return "photos/" + os.path.basename(p)
    return None


def face(f, size=140, **kw):
    return art.face_svg(ART_FACE.get(f, f), size=size, **kw)


class Book:
    def __init__(self, lang):
        self.lang = lang
        self.L = T[lang]
        self.pages = []  # (id, html, cls)
        self.n = {}

    def x(self, d):
        return d[self.lang]

    def add(self, pid, inner, cls="", back=None):
        self.pages.append((pid, inner, cls, back))

    def pg(self, pid):
        return f'<span class="pg">{self.L["page"]} {{{{PG:{pid}}}}}</span>'

    # ---------------------------------------------------------------- pages
    def cover(self):
        L = self.L
        faces = "".join(face(f, 90, guides=False) for f in FACES)
        self.add("cover", f'<div class="brand">{L["brand"]}</div><h1>{L["title"]}</h1><p class="sub">{L["sub"]}</p>'
                 f'<div class="faces">{faces}</div><div class="line"></div><div class="ed">{L["ed"]}</div>', "dark cover")

    def how(self):
        L = self.L
        steps = "".join(f'<div><span>0{i + 1}</span>{E(s)}</div>' for i, s in enumerate(L["steps"]))
        lis = "".join(f"<li>{s}</li>" for s in L["how"])
        self.add("how", f'<div class="k">{L["how_k"]}</div><h2>{L["how_t"]}</h2><div class="steps">{steps}</div><ol class="nums">{lis}</ol>'
                 f'<div class="box fill" style="margin-top:12pt"><div class="k" style="margin-bottom:4pt">{L["trust_k"]}</div><p style="font-size:8.5pt;margin:0">{E(L["trust"])}</p></div>'
                 f'<div style="margin-top:16pt"><a class="btn" href="#q1">{L["start"]}</a></div>')

    def q1(self):
        L = self.L
        steps = "".join(f"<li>{E(s)}</li>" for s in L["q1_steps"])
        cards = "".join(
            f'<a class="choice" href="#q2-{f}">{self.pg("q2-" + f)}{face(f, 120)}<b>{E(self.x(FACEINFO[f]["name"]))}</b>'
            f'<small>{E(self.x(FACEINFO[f]["characteristics"]))}</small></a>' for f in FACES)
        self.add("q1", f'<div class="k">{L["q"]} 01 / 04</div><h2>{L["q1"]}</h2><p class="lead" style="font-size:8.8pt">{L["q1_how"]}</p>'
                 f'<ol class="nums" style="display:grid;grid-template-columns:1fr 1fr;column-gap:10pt;margin:6pt 0 4pt">{steps}</ol>'
                 f'<div class="choices c3">{cards}</div><p style="font-size:7.6pt;color:#7a7a7a;margin-top:8pt">{E(L["q1_tip"])}</p>', back="how")

    def q2(self, f):
        L = self.L
        cards = "".join(
            f'<a class="choice" href="#r-{f}-{h}">{self.pg(f"r-{f}-{h}")}{art.strands_svg(h, 70)}<b>{E(self.x(HAIRINFO[h]["name"]))}</b>'
            f'<small>{E(L["hair_hint"][h])}</small></a>' for h in HAIRS)
        fi = FACEINFO[f]
        self.add(f"q2-{f}", f'<div class="mini">{face(f, 80)}<div><div class="k" style="margin:0">{L["your_face"]}</div>'
                 f'<h3 style="font-size:20pt">{E(self.x(fi["name"]))}</h3><p style="font-size:8pt;color:#7a7a7a;margin:0">{E(self.x(fi["characteristics"]))}</p></div></div>'
                 f'<div class="k">{L["q"]} 02 / 04</div><h2>{L["q2"]}</h2><p class="lead">{L["q2_how"]}</p>'
                 f'<div class="choices c2" style="margin-top:10pt">{cards}</div>', back="q1")

    def prod_line(self, ln):
        L = self.L
        ids = [i for i in (ln["styling"], ln["finishing"]) if i]
        if not ids:
            return f'<div class="prod"><b>{L["product"]}:</b> {L["none_needed"]}</div>'
        return f'<div class="prod"><b>{L["product"]}:</b> ' + " + ".join(
            f'{E(self.x(PROD[i]["name"]))} ({E(self.x(PROD[i]["amount"]).rstrip(".").lower())})' for i in ids) + "</div>"

    def prod_how(self, ln):
        ids = [i for i in (ln["styling"], ln["finishing"]) if i]
        return "".join(f'<div class="cv" style="color:#3a3a3a"><b>{E(self.x(PROD[i]["name"]))}:</b> {E(self.x(PROD[i]["howToApply"]))}</div>' for i in ids)

    def result(self, f, h):
        L = self.L
        r = D["results"][f"{f}-{h}"]
        lanes = ""
        for k in ("pro", "modern", "minimal"):
            ln = r["lanes"][k]
            c = CUT[ln["id"]]
            rs = "".join(f"<li>{E(self.x(x))}</li>" for x in ln["reasons"][:3])
            alt = f' · {L["alt"]}: {E(self.x(CUT[ln["alt"]]["name"]))}' if ln["alt"] else ""
            lanes += (f'<div class="lane"><div><div class="lk">{L["lanes"][k]}</div><div class="ld">{L["lane_d"][k]}</div>'
                      f'<div class="sc">{ln["score"]}%<br><small>{L["match"].upper()}</small></div></div>'
                      f'<div><h3>{E(self.x(c["name"]))}</h3><div class="desc">{E(self.x(c["description"]))}</div>'
                      f'<div class="meta"><div><span>{L["length"].upper()}</span>{E(self.x(c["recommendedLength"]))}</div>'
                      f'<div><span>{L["barber_every"].upper()}</span>{c["barberWeeks"][0]}–{c["barberWeeks"][1]} {L["weeks"]}</div>'
                      f'<div><span>{L["styling"].upper()}</span>{c["stylingMinutes"]} {L["minutes"]}</div></div>'
                      f'<ul class="reasons">{rs}</ul>{self.prod_line(ln)}<div style="font-size:7.2pt;color:#7a7a7a;margin-top:2pt">{alt.lstrip(" ·")}</div></div></div>')
        title = f'{E(self.x(FACEINFO[f]["name"]))} · {E(self.x(HAIRINFO[h]["name"]))}'
        self.add(f"r-{f}-{h}", f'<div class="k">{L["res_k"]}</div><h2 style="font-size:22pt;margin-bottom:6pt">{title}</h2>{lanes}'
                 f'<a class="more" href="#d-{f}-{h}">{L["details"]}</a>', back=f"q2-{f}")

    def details(self, f, h):
        L = self.L
        r = D["results"][f"{f}-{h}"]
        out = ""
        for k in ("pro", "modern", "minimal"):
            ln = r["lanes"][k]
            c = CUT[ln["id"]]
            st = "".join(f"<li>{E(self.x(s))}</li>" for s in c["stylingSteps"])
            cv = "".join(f"<div>· {E(self.x(x))}</div>" for x in ln["cautions"][:2])
            ph = photo("cut-" + c["id"])
            th = f'<a class="thumb" href="#ph-cut-{c["id"]}"><img src="{ph}"><small>{L["see_photo"]} →</small></a>' if ph else ""
            out += (f'<div class="dl{" dlrow" if ph else ""}"><div><div class="k" style="margin-bottom:2pt">{L["lanes"][k]}</div><h3>{E(self.x(c["name"]))}</h3>'
                    f'<div class="bn"><i>{L["show"]}</i>{E(self.x(c["barberNotes"]))}</div>'
                    + (f'<ol>{st}</ol>' if st else "") + self.prod_how(ln) + (f'<div class="cv">{cv}</div>' if cv else "") + f"</div>{th}</div>")
        th = r["thin"]
        thin_prod = " + ".join(E(self.x(PROD[i]["name"])) for i in (th["styling"], th["finishing"]) if i)
        out += (f'<div class="box fill"><div class="k" style="margin-bottom:3pt">{L["thin_k"]}</div><p style="font-size:8pt;margin:0">{L["thin"]} '
                f'<b>{E(self.x(CUT[th["id"]]["name"]))}</b>{" · " + thin_prod if thin_prod else ""}.</p></div>')
        ex = r["excluded"]
        if ex:
            out += (f'<p style="font-size:7.6pt;color:#7a7a7a;margin-top:7pt"><b style="color:#111;letter-spacing:.14em">{L["avoid"]}:</b> '
                    + "; ".join(f'{E(self.x(CUT[e["id"]]["name"]))} ({E(self.x(e["reason"]).rstrip("."))})' for e in ex[:4]) + ".</p>")
        self.add(f"d-{f}-{h}", out + f'<div class="next"><a href="#q3">{L["next_q3"]}</a></div>', back=f"r-{f}-{h}")

    def q3(self):
        L = self.L
        rows = "".join(f'<a class="choice row" href="#w-{k}"><div><b>{E(v[0])}</b><small>{E(v[1])}</small></div>{self.pg("w-" + k)}</a>' for k, v in L["scalp"].items())
        self.add("q3", f'<div class="k">{L["q"]} 03 / 04</div><h2>{L["q3"]}</h2><p class="lead">{L["q3_how"]}</p><div class="choices" style="margin-top:12pt">{rows}</div>')

    def wash(self, k):
        L = self.L
        rows = D["wash"][k]
        sh = PROD[rows[0]["shampoo"]]
        tr = ""
        for r in rows:
            cond = E(self.x(PROD[r["conditioner"]]["name"])) if r["conditioner"] else "—"
            fine = r["conditionerFine"]
            fn = f'<br><span style="color:#7a7a7a;font-size:7pt">{L["fine_note"]} {E(self.x(PROD[fine]["name"]))}</span>' if fine and fine != r["conditioner"] else ""
            tr += f'<tr><td><b>{E(self.x(HAIRINFO[r["hair"]]["name"]))}</b></td><td>{L["freq"][r["freq"]]}</td><td>{cond}{fn}</td></tr>'
        ex = "".join(f'<div style="font-size:7.4pt;color:#7a7a7a">{E(e["brand"])} — {E(e["product"])}</div>' for e in sh["examples"])
        rules = "".join(f"<li>{E(s)}</li>" for s in L["wash_rules"])
        derm = f'<div class="box black" style="margin-top:8pt"><p style="font-size:8pt;margin:0;color:#ddd">{E(L["derm"])}</p></div>' if k in ("dandruff", "sensitive", "dry") else ""
        self.add(f"w-{k}", f'<div class="k">{L["wash_k"]} · {E(L["scalp"][k][0]).upper()}</div>'
                 f'<div class="box fill"><div class="k" style="margin-bottom:2pt">{L["shampoo"]}</div><h3 style="font-size:19pt">{E(self.x(sh["name"]))}</h3>'
                 f'<p style="font-size:8.4pt;margin:3pt 0">{E(self.x(sh["whatItDoes"]))}</p>'
                 f'<p style="font-size:8pt;margin:0"><b>{L["amount"]}:</b> {E(self.x(sh["amount"]))} <b>{L["how_apply"]}:</b> {E(self.x(sh["howToApply"]))}</p>{ex}</div>'
                 f'<div class="k" style="margin-top:12pt">{L["freq_t"]}</div><table><tr><th>{L["hair_col"]}</th><th>{L["freq_col"]}</th><th>{L["cond_col"]}</th></tr>{tr}</table>'
                 f'<p style="font-size:7.4pt;color:#7a7a7a;margin-top:5pt">{E(L["short_note"])}</p>'
                 f'<ol class="nums" style="margin-top:8pt">{rules}</ol>{derm}'
                 f'<div class="next"><a href="#q4">{L["next_q4"]}</a></div>', back="q3")

    def q4(self):
        L = self.L
        rows = "".join(f'<a class="choice row" href="#{"fin" if k == "none" else "b-" + k}"><div><b>{E(v[0])}</b><small>{E(v[1])}</small></div>'
                       f'{self.pg("fin" if k == "none" else "b-" + k)}</a>' for k, v in L["bd"].items())
        self.add("q4", f'<div class="k">{L["q"]} 04 / 04</div><h2>{L["q4"]}</h2><p class="lead">{L["q4_how"]}</p><div class="choices" style="margin-top:12pt">{rows}</div>')

    def beard(self, d):
        L = self.L
        tr = ""
        for r in D["beards"][d]:
            e = BEARD[r["easy"]] if r["easy"] else None
            fu = BEARD[r["full"]] if r["full"] else None
            cell = lambda b: (f'<a href="#ph-beard-{b["id"]}" style="border-bottom:1px solid #111"><b>{E(self.x(b["name"]))}</b></a><br>' if photo("beard-" + b["id"]) else f'<b>{E(self.x(b["name"]))}</b><br>') + f'<span style="color:#7a7a7a">{E(self.x(b["length"]))}</span>' if b else "—"
            tr += f'<tr><td><b>{E(self.x(FACEINFO[r["face"]]["name"]))}</b></td><td>{cell(e)}</td><td>{cell(fu)}</td></tr>'
        fb = BEARD["full-beard"]
        extra = ""
        if d == "high":
            ok = [E(self.x(FACEINFO[f]["name"])).lower() for f in FACES if fb["faceShapes"][f] >= 2]
            extra = f'<p style="font-size:8pt;margin-top:6pt">{L["long_ok"]} {", ".join(ok)}.</p>'
        if d == "patchy":
            extra = f'<p style="font-size:8pt;margin-top:6pt;color:#3a3a3a">{E(L["not_full"])}</p>'
        used = [BEARD[x] for x in dict.fromkeys(i for r in D["beards"][d] for i in (r["easy"], r["full"]) if i)]
        trims = "".join(f'<li><b>{E(self.x(b["name"]))}:</b> {E(self.x(b["trimming"]))}</li>' for b in used[:3])
        prods = [PROD[p] for p in ("beard-wash", "beard-oil", "beard-balm")]
        pr = "".join(f'<div class="box" style="padding:7pt"><b style="font-size:8pt">{E(self.x(p["name"]))}</b><div style="font-size:7.3pt;color:#3a3a3a;line-height:1.4">{E(self.x(p["whenToUse"]))} {E(self.x(p["amount"]))}</div></div>' for p in prods)
        self.add(f"b-{d}", f'<div class="k">{L["beard_k"]} · {E(L["bd"][d][0]).upper()}</div><p class="lead" style="margin-bottom:6pt">{L["beard_how"]}</p>'
                 f'<table><tr><th>{L["face_col"]}</th><th>{L["easy_col"]}</th><th>{L["full_col"]}</th></tr>{tr}</table>{extra}'
                 f'<ol class="nums" style="margin-top:9pt">{trims}</ol>'
                 f'<div class="k" style="margin-top:6pt">{L["beard_routine"]}</div><div class="choices c3">{pr}</div>'
                 f'<div class="next"><a href="#fin">{L["fin_k"]}  →</a></div>', back="q4")

    def fin(self):
        L = self.L
        lis = "".join(f"<li>{E(s)}</li>" for s in L["fin"])
        rules = "".join(f"<li>{E(s)}</li>" for s in L["fin_rules"])
        self.add("fin", f'<div class="k">{L["fin_k"]}</div><h2>{L["fin_t"]}</h2><ol class="nums">{lis}</ol>'
                 f'<div class="box fill" style="margin-top:10pt"><div class="k">{L["fin_rules_k"]}</div><ol class="nums" style="margin:0">{rules}</ol></div>'
                 f'<div class="k" style="margin-top:16pt">{L["method_k"]}</div>' + "".join(f'<p style="font-size:7.8pt;color:#3a3a3a">{E(s)}</p>' for s in L["method"]), back="q1")

    def gallery(self):
        L = self.L
        for c in KB["haircuts"]:
            ph = photo("cut-" + c["id"])
            if not ph:
                continue
            pts = [self.x(c["recommendedLength"]), f'{L["every"]} {c["barberWeeks"][0]}–{c["barberWeeks"][1]} {L["weeks"]}', self.x(c["barberNotes"])]
            self.add(f"ph-cut-{c['id']}", f'<img src="{ph}"><div class="cap"><div class="k">{L["photo_k"]}</div><h2>{E(self.x(c["name"]))}</h2>'
                     f'<div class="tag">{E(self.x(c["description"]).split(".")[0]).upper()}</div><ul>' + "".join(f"<li>{E(p)}</li>" for p in pts) + "</ul></div>", "ph")
        for b in KB["beards"]:
            ph = photo("beard-" + b["id"])
            if not ph:
                continue
            pts = [self.x(b["description"]), self.x(b["trimming"]), self.x(b["styling"])]
            self.add(f"ph-beard-{b['id']}", f'<img src="{ph}"><div class="cap"><div class="k">{L["photo_k"]}</div><h2>{E(self.x(b["name"]))}</h2>'
                     f'<div class="tag">{E(self.x(b["length"]))}</div><ul>' + "".join(f"<li>{E(p)}</li>" for p in pts) + "</ul></div>", "ph")

    def back_cover(self):
        L = self.L
        self.add("end", f'<div style="position:absolute;left:.6in;bottom:.9in"><div class="brand" style="font-size:8pt;letter-spacing:.42em;color:#bbb;font-weight:600">{L["brand"]}</div>'
                 f'<p style="color:#9a9a9a;margin-top:8pt">{E(L["contact"])}</p></div>', "dark")

    def build(self):
        self.cover()
        self.how()
        self.q1()
        for f in FACES:
            self.q2(f)
        for f in FACES:
            for h in HAIRS:
                self.result(f, h)
                self.details(f, h)
        self.q3()
        for k in ("normal", "oily", "dry", "sensitive", "dandruff"):
            self.wash(k)
        self.q4()
        for d in ("patchy", "low", "medium", "high"):
            self.beard(d)
        self.fin()
        self.gallery()
        self.back_cover()
        num = {pid: i + 1 for i, (pid, *_r) in enumerate(self.pages)}
        out = []
        for i, (pid, inner, cls, back) in enumerate(self.pages):
            for k, v in num.items():
                inner = inner.replace("{{PG:" + k + "}}", str(v))
            b = f'<a class="back" href="#{back}">{self.L["back"]}</a>' if back else ""
            fol = "" if pid in ("cover", "end") else f'<div class="folio"><span>{self.L["brand"]} · {self.L["folio"]}</span><span>{i + 1}</span></div>'
            out.append(f'<section class="page {cls}" id="{pid}">{b}{inner}{fol}</section>')
        head = ('<!doctype html><html lang="' + self.lang + '"><head><meta charset="utf-8">'
                '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
                f"<style>{CSS}</style></head><body>")
        open(os.path.join(HERE, f"book_{self.lang}.html"), "w").write(head + "".join(out) + "</body></html>")
        return len(self.pages)


if __name__ == "__main__":
    for lang in ("sq", "en"):
        print(lang, Book(lang).build(), "pages")
