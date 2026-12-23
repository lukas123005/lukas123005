"""Image prompts for the example photos (one per haircut and beard), in the style of the user's reference:
faceless white mannequin head, black cape, light grey studio background, front view large on top,
back view and side profile below. No text in the image: the book adds the captions itself."""
BASE = ("Professional barbershop haircut reference sheet, photorealistic studio photo collage on a plain light grey background. "
        "Layout: one large front view on top, below it two smaller panels side by side: back view on the left, side profile on the right. "
        "Subject: a smooth matte white faceless mannequin head with realistic white ears and neck, wearing a black barber cape, "
        "with real dark brown-black human hair. {style} Soft even studio lighting, sharp hair texture detail, minimal monochrome look. "
        "Absolutely no text, no letters, no logos, no watermark.")
CUTS = {
    "low-fade": "Haircut: LOW FADE - fade starts very low just above the ear and at the neckline, sides keep weight, top 4-6 cm textured and combed slightly to the side.",
    "mid-fade": "Haircut: MID FADE - skin at the temple line above the top of the ear blending smoothly upward, top 5-7 cm textured and pushed up and back.",
    "high-fade": "Haircut: HIGH FADE - skin fade climbing high up to the temples and the parietal ridge, short textured top 3-4 cm, strong contrast.",
    "skin-fade": "Haircut: SKIN FADE - sides and back shaved to bare skin at the bottom with a seamless gradient, top 4-6 cm messy texture.",
    "taper-fade": "Haircut: CLASSIC TAPER - natural scissor-cut sides, only the sideburns and nape tapered short, top 5-7 cm neatly combed to one side.",
    "french-crop": "Haircut: FRENCH CROP - short textured top brushed forward with a short straight blunt fringe on the forehead, low fade on the sides.",
    "textured-crop": "Haircut: TEXTURED CROP - choppy heavily textured top 4-6 cm falling forward with a messy fringe, low skin fade on the sides.",
    "buzz-cut": "Haircut: BUZZ CUT - one even very short clipper length all over the head, about 6 mm, crisp neckline and ear outlines.",
    "crew-cut": "Haircut: CREW CUT - short sides and back, top 2-3 cm slightly longer at the front and graduating shorter toward the crown, neat and classic.",
    "side-part": "Haircut: SIDE PART - top 7-9 cm combed neatly to one side with a visible clean side parting, tapered sides, smooth semi-matte finish.",
    "slick-back": "Haircut: SLICK BACK - top 9-11 cm combed straight back with a soft shine, short undercut sides, no parting.",
    "pompadour": "Haircut: POMPADOUR - high rounded volume at the front swept up and back, longer front 10 cm, short faded sides, glossy finish.",
    "quiff": "Haircut: QUIFF - front lifted upward with loose textured volume, top 7-9 cm, matte finish, mid fade on the sides.",
}
BEARD_BASE = ("Professional barbershop beard style reference sheet, photorealistic studio photo collage on a plain light grey background. "
              "Layout: one large front view on top, two smaller panels below: three-quarter view on the left, side profile on the right. "
              "Subject: a smooth matte white faceless mannequin head (no eyes, nose or mouth details) with realistic ears, short dark hair with a low fade, "
              "black barber cape, with a real dark brown-black beard: {style} Soft even studio lighting, sharp beard texture, minimal monochrome look. "
              "Absolutely no text, no letters, no logos, no watermark.")
BEARDS = {
    "stubble": "an even 2 mm stubble covering cheeks, jaw, chin and upper lip, clean neckline.",
    "heavy-stubble": "an even 5 mm heavy stubble, fuller and darker, natural cheek line, clean neckline.",
    "short-boxed": "a short boxed beard about 1 cm, sides shorter than the chin, crisp straight cheek lines and neckline.",
    "corporate": "a neat full corporate beard about 1.5 cm, very tidy even shape, moustache trimmed above the lip.",
    "full-beard": "a full long beard about 4 cm, rounded controlled shape, connected moustache.",
    "goatee": "a goatee on the chin only connected to a moustache, cheeks clean shaven, width no wider than the mouth.",
    "balbo": "a balbo beard: moustache separated from a chin beard with a soul patch, no sideburns, cheeks clean shaven.",
}
def all_prompts():
    out = {f"cut-{k}": BASE.format(style=v) for k, v in CUTS.items()}
    out.update({f"beard-{k}": BEARD_BASE.format(style=v) for k, v in BEARDS.items()})
    return out
if __name__ == "__main__":
    import json; print(json.dumps(all_prompts(), indent=1, ensure_ascii=False))
