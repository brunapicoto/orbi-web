// ORBI design tokens — single source of truth
// Light + dark palettes. Type, motion, radii.

// ORBI palettes — "Vesper" is the primary brand direction (aubergine + saffron + bone).
// "Linen" is the original warm-terracotta direction, kept as an alternate.

const ORBI_PALETTES = {
  // ───────────────────────────────────────────────────────────
  // NOLITA · the brand. One identity, two services — lunch and dinner.
  // Day mode = warm linen morning light.
  // Night mode = warm umber dark, never cold or blue.
  // Accent (terracotta) is the same in both — the thread between hours.
  // ───────────────────────────────────────────────────────────
  nolita: {
    light: {
      // Day mode — warm linen, like a printed menu at lunch service.
      bg:        '#F1EBD8',  // warm linen, never pure white
      bgSoft:    '#E2D5BC',  // deeper sand — cards have definition
      surface:   '#E8DDC4',  // raised card
      paper:     '#FAF4E1',  // top-of-stack paper
      ink:       '#2A1F19',  // deep walnut — never pure black
      inkSoft:   '#5C4A3D',
      inkMuted:  '#8C7864',  // warm pebble
      inkFaint:  '#B8A892',
      hairline:  'rgba(42,31,25,0.08)',
      divider:   'rgba(42,31,25,0.12)',

      terracotta: '#B85C3A',  // the accent — same in both modes
      ember:      '#8C2E20',  // emphasis
      olive:      '#6B7A4F',
      gold:       '#A8794A',
      vellum:     '#E8D9BC',
    },
    dark: {
      // Night mode — warm umber dark. Brown and red underneath.
      // Wooden table in low light, not a void. Not blue. Not gray.
      bg:        '#1A1208',  // warm umber dark
      bgSoft:    '#221808',
      surface:   '#2A1F12',  // walnut surface
      paper:     '#33261A',  // raised paper
      ink:       '#F1EBD8',  // aged cream
      inkSoft:   '#C9B89D',
      inkMuted:  '#8C7864',
      inkFaint:  '#5C4A3D',
      hairline:  'rgba(241,235,216,0.06)',
      divider:   'rgba(241,235,216,0.10)',

      terracotta: '#B85C3A',  // exact same accent — the thread between modes
      ember:      '#D27858',  // brighter for dark contrast
      olive:      '#8C9C6B',
      gold:       '#C49968',
      vellum:     '#2A1F12',
    },
  },
  // ───────────────────────────────────────────────────────────
  // CLARET — wine IS the surface. Deep bordeaux background, aged
  // cream text, a warm honey accent that glows like candlelight
  // against the wine. The leather-bound reservation book.
  // ───────────────────────────────────────────────────────────
  claret: {
    light: {
      // "Day" service — wine, but lifted: bordeaux with a little more light.
      bg:        '#3A141C',  // claret / bordeaux — base stays as dark as it was
      bgSoft:    '#471A24',
      surface:   '#5A1E30',  // card layer — lifted so cards rise without borders
      paper:     '#5C2235',  // top of stack — lightest wine
      ink:       '#F1EBD8',  // aged cream
      inkSoft:   '#D8C3A8',
      inkMuted:  '#B0917F',
      inkFaint:  '#7E5F5C',
      hairline:  'rgba(241,235,216,0.09)',
      divider:   'rgba(241,235,216,0.14)',

      terracotta: '#B85C3A',  // burnt terracotta — the accent. earth & candlelight, not jewelry.
      ember:      '#A8522E',  // deeper burnt terracotta, emphasis
      olive:      '#A8965C',
      gold:       '#B85C3A',  // any "gold" usage now resolves to burnt terracotta
      vellum:     '#5A1E30',
    },
    dark: {
      // "Night" service — deeper into the bottle.
      bg:        '#240C12',  // black-cherry — base stays dark
      bgSoft:    '#2F1018',
      surface:   '#421826',  // lifted card layer
      paper:     '#4A1C2C',  // top of stack
      ink:       '#F1EBD8',
      inkSoft:   '#D4BFA5',
      inkMuted:  '#A0867C',
      inkFaint:  '#6E544F',
      hairline:  'rgba(241,235,216,0.07)',
      divider:   'rgba(241,235,216,0.11)',

      terracotta: '#C2683E',  // burnt terracotta, a touch brighter on the dark
      ember:      '#B85C3A',
      olive:      '#A8965C',
      gold:       '#C2683E',
      vellum:     '#421826',
    },
  },
};

// LINEN — the original warm-cream direction. Kept for the comparison artboard
// and the Tweaks "Linen (old)" option.
ORBI_PALETTES.linen = {
  light: {
    bg: '#F1E8D9', bgSoft: '#E9DDC8', surface: '#F8F2E6', paper: '#FFFCF5',
    ink: '#2A1F19', inkSoft: '#5C4A3D', inkMuted: '#8C7864', inkFaint: '#B8A892',
    hairline: 'rgba(42,31,25,0.08)', divider: 'rgba(42,31,25,0.10)',
    terracotta: '#B8553A', ember: '#8C2E20', olive: '#6B7A4F', gold: '#A8794A', vellum: '#E8D9BC',
  },
  dark: {
    bg: '#15110D', bgSoft: '#1F1812', surface: '#291F18', paper: '#352820',
    ink: '#F1E8D9', inkSoft: '#C9B89D', inkMuted: '#8C7864', inkFaint: '#5C4A3D',
    hairline: 'rgba(241,232,217,0.08)', divider: 'rgba(241,232,217,0.12)',
    terracotta: '#D27858', ember: '#B8553A', olive: '#8C9C6B', gold: '#C49968', vellum: '#3D2F22',
  },
};

// WINE ON HONEY — honey-amber surfaces, deep wine accent + wine-dark text.
// Golden hour in the dining room: warm amber base, bordeaux as the ink that sings.
ORBI_PALETTES.honeywine = {
  light: {
    bg:        '#E8C887',  // honey amber
    bgSoft:    '#DDB96E',  // deeper honey — cards
    surface:   '#EAce8E',  // raised honey card
    paper:     '#F2D89E',  // top of stack, lighter honey
    ink:       '#3A0E18',  // wine-dark ink, almost black-cherry
    inkSoft:   '#6E2030',
    inkMuted:  '#9A6248',  // caramel
    inkFaint:  '#BE9A6A',
    hairline:  'rgba(58,14,24,0.10)',
    divider:   'rgba(58,14,24,0.16)',

    terracotta: '#8C2837',  // deep wine — the accent
    ember:      '#A8202F',  // brighter wine
    olive:      '#6B7A4F',
    gold:       '#A8794A',
    vellum:     '#DDB96E',
  },
  dark: {
    bg:        '#5C2533',  // mulled wine — honey steeped dark
    bgSoft:    '#4A1C28',
    surface:   '#54222E',
    paper:     '#5E2836',
    ink:       '#F2D89E',  // honey text on wine
    inkSoft:   '#E0BC7E',
    inkMuted:  '#C29862',
    inkFaint:  '#8C6848',
    hairline:  'rgba(242,216,158,0.10)',
    divider:   'rgba(242,216,158,0.16)',

    terracotta: '#E8C887',  // honey glows as the accent in the dark
    ember:      '#F2D89E',
    olive:      '#A8965C',
    gold:       '#E8C887',
    vellum:     '#54222E',
  },
};

// BORDEAUX-ON-LINEN — the earlier favorite: warm beige surfaces, deep
// oxblood wine accent. Light, airy, with a wine-dark heart.
ORBI_PALETTES.bordeaux = {
  light: {
    bg: '#F1EBD8', bgSoft: '#E2D5BC', surface: '#E8DDC4', paper: '#FAF4E1',
    ink: '#2A1F19', inkSoft: '#5C4A3D', inkMuted: '#8C7864', inkFaint: '#B8A892',
    hairline: 'rgba(42,31,25,0.08)', divider: 'rgba(42,31,25,0.12)',
    terracotta: '#8C2837', ember: '#B23A4C', olive: '#6B7A4F', gold: '#A8794A', vellum: '#E8D9BC',
  },
  dark: {
    bg: '#1A1208', bgSoft: '#221808', surface: '#2A1F12', paper: '#33261A',
    ink: '#F1EBD8', inkSoft: '#C9B89D', inkMuted: '#8C7864', inkFaint: '#5C4A3D',
    hairline: 'rgba(241,235,216,0.06)', divider: 'rgba(241,235,216,0.10)',
    terracotta: '#B23A4C', ember: '#8C2837', olive: '#8C9C6B', gold: '#C49968', vellum: '#2A1F12',
  },
};

// ORBI WEB — the current brand, matched to orbi-web-delta.vercel.app.
// bordeaux #7a1428 · ink #0e0c0d · lavender #8fa3f5 · bone #f4f1f1.
// Day = bordeaux surface with near-black cards (the sign-in page).
// Night = ink surface with bordeaux + lavender accents (the landing page).
ORBI_PALETTES.orbiweb = {
  light: {
    bg:        '#7A1428',  // bordeaux
    bgSoft:    '#6A1022',
    surface:   '#8E2239',  // lifted bordeaux — chips, icon wells
    paper:     '#0E0C0D',  // ink cards, like the sign-in input
    ink:       '#F4F1F1',  // bone
    inkSoft:   '#E4DCDE',
    inkMuted:  '#C9B8BC',
    inkFaint:  '#9C7C84',
    hairline:  'rgba(244,241,241,0.10)',
    divider:   'rgba(244,241,241,0.18)',

    terracotta: '#8FA3F5', // lavender — the accent
    ember:      '#C9D2FA', // lavender soft
    olive:      '#9FD3B0',
    gold:       '#C9D2FA',
    vellum:     '#1A1618',
  },
  dark: {
    bg:        '#0E0C0D',  // ink
    bgSoft:    '#151213',
    surface:   '#1A1618',  // ink-2
    paper:     '#1F1A1C',
    ink:       '#F4F1F1',
    inkSoft:   '#D6D0D1',
    inkMuted:  '#B9B3B5',
    inkFaint:  '#6E6668',
    hairline:  'rgba(244,241,241,0.07)',
    divider:   '#2E2729',  // line

    terracotta: '#8FA3F5',
    ember:      '#C9D2FA',
    olive:      '#9FD3B0',
    gold:       '#C9D2FA',
    vellum:     '#2A0A12', // deep bordeaux panel
  },
};
ORBI_PALETTES.orbiweb.bordeaux = '#7A1428';

const ORBI_LIGHT = { ...ORBI_PALETTES.orbiweb.light };
const ORBI_DARK  = { ...ORBI_PALETTES.orbiweb.dark };

// Type families — Instrument Serif for the voice, Inter for UI, IBM Plex Mono for labels.
const ORBI_TYPE = {
  display: '"Instrument Serif", "Cormorant Garamond", Georgia, serif',
  sans:    '"Inter", "Inter Tight", "Helvetica Neue", Arial, sans-serif',
  tight:   '"Inter Tight", "Inter", "Helvetica Neue", Arial, sans-serif',
  mono:    '"IBM Plex Mono", ui-monospace, Menlo, monospace',
};

// Motion presets
const ORBI_EASE = {
  hush:    'cubic-bezier(0.22, 0.61, 0.36, 1)',    // entry
  settle:  'cubic-bezier(0.4, 0, 0.2, 1)',         // standard
  candle:  'cubic-bezier(0.34, 1.56, 0.64, 1)',    // soft bounce
};

// Occasions — the curated list users pick from
const ORBI_OCCASIONS = [
  { id: 'longlunch',  label: 'long lunch',          dot: '#B8553A' },
  { id: 'afterwork',  label: 'after-work',          dot: '#8C2E20' },
  { id: 'brunch',     label: 'slow brunch',         dot: '#A8794A' },
  { id: 'roundofdrinks', label: 'a round of drinks', dot: '#8C2E20' },
  { id: 'watchmatch', label: 'watching the match',  dot: '#6B7A4F' },
  { id: 'morningrun', label: 'morning run club',    dot: '#6B7A4F' },
  { id: 'naturalwine',label: 'natural wine',        dot: '#B8553A' },
  { id: 'sundayroast',label: 'sunday roast',        dot: '#6B7A4F' },
  { id: 'birthday',   label: 'someone’s birthday', dot: '#B8553A' },
  { id: 'noplans',    label: 'no plans, no agenda', dot: '#8C7864' },
  { id: 'postworkout',label: 'post-workout',        dot: '#6B7A4F' },
  { id: 'newincity',  label: 'new in the city',     dot: '#A8794A' },
  { id: 'momswbabies',label: 'moms with babies',    dot: '#B8553A' },
  { id: 'quietnight', label: 'a quiet night',       dot: '#5C4A3D' },
  { id: 'celebrate',  label: 'something to celebrate', dot: '#8C2E20' },
  { id: 'workingthrough', label: 'working through something', dot: '#6B7A4F' },
];

// Venue kinds — ORBI is more than dinner. Each kind names what a "seat" joins.
// icon is a string resolved to a component at render (icons.jsx loads after this).
const ORBI_KINDS = [
  { id: 'dinner', label: 'dinner',      group: 'the table',  open: 'seats',  icon: 'IcSeatF' },
  { id: 'drinks', label: 'drinks',      group: 'the round',  open: 'spots',  icon: 'IcGlass' },
  { id: 'run',    label: 'run club',    group: 'the pack',   open: 'spots',  icon: 'IcRun' },
  { id: 'watch',  label: 'watch party', group: 'the screen', open: 'seats',  icon: 'IcScreen' },
  { id: 'coffee', label: 'coffee',      group: 'the table',  open: 'seats',  icon: 'IcCup' },
  { id: 'culture',  label: 'culture',   group: 'the group',  open: 'spots',  icon: 'IcPalette' },
  { id: 'wellness', label: 'sauna',     group: 'the group',  open: 'spots',  icon: 'IcSteam' },
  { id: 'study',    label: 'study',     group: 'the table',  open: 'seats',  icon: 'IcBook' },
];
const ORBI_KIND = (id) => ORBI_KINDS.find(k => k.id === id) || ORBI_KINDS[0];

// Tasteful unsplash photo ids — restaurants, dishes, tables, candles
const ORBI_IMAGES = {
  // Restaurant interiors / tables (warm, candlelit, editorial)
  table1:   'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
  table2:   'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
  table3:   'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
  table4:   'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800&q=80',
  table5:   'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&q=80',
  pasta:    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80',
  wine:     'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80',
  bistro:   'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
  candle:   'https://images.unsplash.com/photo-1543007631-283050bb3e8c?w=800&q=80',
  brunch:   'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800&q=80',
  // Beyond dinner — bars, run clubs, watch parties, coffee
  bar:      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80',
  cocktail: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
  run:      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&q=80',
  park:     'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=800&q=80',
  sports:   'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800&q=80',
  pub:      'https://images.unsplash.com/photo-1538488881038-e252a119ace7?w=800&q=80',
  coffee:   'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=800&q=80',
  // Group / people / dinner moments
  group1:   'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=800&q=80',
  group2:   'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&q=80',
  group3:   'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&q=80',
  group4:   'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
  group5:   'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80',
  group6:   'https://images.unsplash.com/photo-1577303935007-0d306ee638cf?w=800&q=80',
  group7:   'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800&q=80',
  group8:   'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?w=800&q=80',
  // People at the table (selfie-leaning)
  people1:  'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&q=80',
  people2:  'https://images.unsplash.com/photo-1573497019418-b400bb3ab074?w=800&q=80',
  people3:  'https://images.unsplash.com/photo-1564844536311-de546a28c87d?w=800&q=80',
  people4:  'https://images.unsplash.com/photo-1502301197179-65228ab57f78?w=800&q=80',
  people5:  'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=800&q=80',
  people6:  'https://images.unsplash.com/photo-1542528180-a1208c5169a5?w=800&q=80',
  // Portraits for avatars (low-res, tasteful)
  p1: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80',
  p2: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
  p3: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&q=80',
  p4: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80',
  p5: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80',
  p6: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
  p7: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&q=80',
  p8: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=200&q=80',
};

// Text/icon color used on top of the accent (lavender is light → ink text).
const ORBI_ON = '#0E0C0D';

Object.assign(window, { ORBI_ON, ORBI_PALETTES, ORBI_LIGHT, ORBI_DARK, ORBI_TYPE, ORBI_EASE, ORBI_OCCASIONS, ORBI_KINDS, ORBI_KIND, ORBI_IMAGES });
