import type { FaceShapeInfo, HairTypeInfo } from "./types";

/** Face-shape guide. Recommendations are tendencies, never absolute rules: the engine weighs the full profile. */
export const FACE_SHAPE_GUIDE: FaceShapeInfo[] = [
  {
    id: "oval",
    name: { sq: "Ovale", en: "Oval" },
    characteristics: { sq: "Gjatësia pak më e madhe se gjerësia; balli pak më i gjerë se mjekra.", en: "Length slightly greater than width; forehead slightly wider than the chin." },
    complements: { sq: "Pothuajse çdo prerje: quiff, side part, crop, slick back.", en: "Almost any cut: quiff, side part, crop, slick back." },
    lessSuitable: { sq: "Balluke shumë e rëndë që fsheh balancën.", en: "A very heavy fringe that hides the balance." },
    volumeAndLength: { sq: "Volum i moderuar sipër; anët sipas stilit.", en: "Moderate volume on top; sides to taste." },
    styling: { sq: "Zgjidh produktin sipas flokut, jo sipas fytyrës.", en: "Choose the product by hair type, not by face." },
  },
  {
    id: "round",
    name: { sq: "E rrumbullakët", en: "Round" },
    characteristics: { sq: "Gjatësi dhe gjerësi të ngjashme; nofull e butë.", en: "Similar length and width; soft jaw." },
    complements: { sq: "Lartësi sipër dhe anë të shkurtra: quiff, pompadour, mid/high fade.", en: "Height on top and short sides: quiff, pompadour, mid/high fade." },
    lessSuitable: { sq: "Volum anash, balluke e drejtë dhe e rëndë.", en: "Volume on the sides, a straight heavy fringe." },
    volumeAndLength: { sq: "Volum vertikal; anë të shkurtra.", en: "Vertical volume; short sides." },
    styling: { sq: "Produkte që ngrenë: clay, fiber, salt spray.", en: "Lifting products: clay, fibre, salt spray." },
  },
  {
    id: "square",
    name: { sq: "Katrore", en: "Square" },
    characteristics: { sq: "Ballë, mollëza dhe nofull të ngjashme; nofull me kënde.", en: "Forehead, cheekbones and jaw similar; angular jaw." },
    complements: { sq: "Crew cut, crop, side part, buzz.", en: "Crew cut, crop, side part, buzz." },
    lessSuitable: { sq: "Forma shumë katrore sipër që e bëjnë kokën kuti.", en: "Very boxy tops that make the head look square." },
    volumeAndLength: { sq: "Volum i lehtë dhe strukturë.", en: "Light volume and texture." },
    styling: { sq: "Paste dhe clay për strukturë; pomadë për stil klasik.", en: "Paste and clay for texture; pomade for classic looks." },
  },
  {
    id: "rectangle",
    name: { sq: "E zgjatur", en: "Rectangle" },
    characteristics: { sq: "Fytyrë dukshëm më e gjatë se e gjerë.", en: "Face clearly longer than it is wide." },
    complements: { sq: "Balluke, side part me anë jo shumë të shkurtra, taper.", en: "Fringes, side parts with sides not too short, tapers." },
    lessSuitable: { sq: "Volum shumë i lartë dhe high fade.", en: "Very tall volume and high fades." },
    volumeAndLength: { sq: "Më shumë gjerësi anash, pak lartësi.", en: "More width at the sides, little height." },
    styling: { sq: "Krem dhe paste e lehtë; shmang volumin maksimal.", en: "Cream and light paste; avoid maximum volume." },
  },
  {
    id: "heart",
    name: { sq: "Zemër", en: "Heart" },
    characteristics: { sq: "Ballë i gjerë, mjekër e ngushtë.", en: "Wide forehead, narrow chin." },
    complements: { sq: "Balluke me strukturë, side part i butë, mjekër që shton peshë poshtë.", en: "Textured fringe, soft side part, a beard that adds weight lower down." },
    lessSuitable: { sq: "Slick back që zbulon gjithë ballin.", en: "Slick backs that show the whole forehead." },
    volumeAndLength: { sq: "Volum i moderuar; lëvizje përpara.", en: "Moderate volume; forward movement." },
    styling: { sq: "Krem, paste e lehtë, salt spray.", en: "Cream, light paste, salt spray." },
  },
  {
    id: "diamond",
    name: { sq: "Diamant", en: "Diamond" },
    characteristics: { sq: "Mollëza të gjera; ballë dhe mjekër të ngushta.", en: "Wide cheekbones; narrow forehead and chin." },
    complements: { sq: "Balluke me strukturë, quiff i butë, anë jo shumë të shkurtra.", en: "Textured fringe, soft quiff, sides not too short." },
    lessSuitable: { sq: "High skin fade që zbulon mollëzat.", en: "High skin fades that expose the cheekbones." },
    volumeAndLength: { sq: "Gjerësi te balli dhe mjekra.", en: "Width at the forehead and chin." },
    styling: { sq: "Paste, clay e lehtë, salt spray.", en: "Paste, light clay, salt spray." },
  },
];

export const HAIR_TYPE_GUIDE: HairTypeInfo[] = [
  {
    id: "straight",
    name: { sq: "Flokë të drejtë", en: "Straight hair" },
    behaviour: { sq: "Bie rrafsh dhe tregon yndyrën më shpejt; ka nevojë për strukturë.", en: "Falls flat and shows oil sooner; needs texture." },
    techniques: { sq: "Point cutting dhe shtresa për lëvizje; fën me drejtim.", en: "Point cutting and layering for movement; directional blow-drying." },
    products: { sq: "Salt spray + clay/paste; powder për volum.", en: "Salt spray + clay or paste; powder for volume." },
  },
  {
    id: "wavy",
    name: { sq: "Flokë me valë", en: "Wavy hair" },
    behaviour: { sq: "Lëvizje natyrale; mund të krijojë frizz me lagështi.", en: "Natural movement; can frizz in humidity." },
    techniques: { sq: "Lëre gjatësi të mjaftueshme që vala të formohet; mos e hollo shumë.", en: "Leave enough length for the wave to form; don't over-thin." },
    products: { sq: "Krem, salt spray, paste e lehtë.", en: "Cream, salt spray, light paste." },
  },
  {
    id: "curly",
    name: { sq: "Kaçurrela", en: "Curly hair" },
    behaviour: { sq: "Thahet më shpejt dhe ka nevojë për lagështi; tkurret kur thahet.", en: "Dries out faster and needs moisture; shrinks as it dries." },
    techniques: { sq: "Pritet me gjatësi të thatë në mendje; fade i butë anash.", en: "Cut with dry length in mind; a soft fade on the sides." },
    products: { sq: "Leave-in, curl cream, xhel i lehtë.", en: "Leave-in, curl cream, light gel." },
  },
  {
    id: "coily",
    name: { sq: "Shumë kaçurrela", en: "Coily hair" },
    behaviour: { sq: "Fije shumë e kaçurrelt, e brishtë kur është e thatë; tkurrje e madhe.", en: "Very tightly coiled, fragile when dry; high shrinkage." },
    techniques: { sq: "Fade, kontur dhe forma të pastra; krehje me kujdes.", en: "Fades, line-ups and clean shapes; detangle gently." },
    products: { sq: "Leave-in, krem, vaj i lehtë; jo pudra mat.", en: "Leave-in, cream, light oil; no matte powders." },
  },
];
