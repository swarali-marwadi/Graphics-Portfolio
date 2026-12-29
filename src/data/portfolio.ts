import canvasArtworkSrc from '../assets/images/Gemini_Generated_Image_5a1d5128bb1b5665.png';

export type Discipline = 'All' | 'Identity' | 'Editorial' | 'Packaging' | 'Poster';

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  client: string;
  discipline: Exclude<Discipline, 'All'>;
  year: string;
  location: string;
  image: string;
  imageAlt: string;
  aspectClass: string;
  featured?: boolean;
  summary: string;
  overview: string;
  deliverables: string[];
  specifications: string;
  typefaces: string;
  paperOrMedium: string;
  outcome: string;
}

export interface ArchiveEntry {
  id: string;
  year: string;
  title: string;
  client: string;
  discipline: Exclude<Discipline, 'All'>;
  format: string;
  location: string;
  note: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
}

export const CANVAS_ARTWORK = {
  src: canvasArtworkSrc,
  alt: 'Watercolor illustration of a warm golden sun with swirling rays across a white background',
};

export const HERO_ARTWORK = {
  src: '/src/assets/images/hero_artwork_entry_1798199400271.jpg',
  alt: 'Intersecting cobalt, charcoal, and halftone geometric arcs silkscreened on off-white cotton paper',
  caption: 'Study IV — Cobalt Arcs & Halftone Grid, silkscreen edition of 40, Zurich 2026',
};

export const STUDIO_METRICS = [
  { value: '11 yrs', label: 'Independent graphic design practice' },
  { value: '42', label: 'Published identities, books, and editions' },
  { value: '6', label: 'Swiss Design & TDC distinctions' },
  { value: 'ZRH / VIE', label: 'Working between Zurich and Vienna' },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'minimalist-structures',
    index: '01',
    title: 'Minimalist Structures: Modern Form',
    client: 'Kunsthalle Press Basel',
    discipline: 'Editorial',
    year: '2026',
    location: 'Basel',
    image: '/src/assets/images/work_monograph_book_1798199402790.jpg',
    imageAlt: 'Open linen-bound architectural monograph showing concrete photography and crisp Swiss margins',
    aspectClass: 'aspect-[4/3]',
    featured: true,
    summary: 'A 312-page linen-bound monograph indexing twentieth-century Alpine concrete pavilions.',
    overview:
      'Designed around a strict nine-column asymmetric grid that honors the silence of archival contact sheets. Duotone black-and-warm-gray plates sit beside tightly rag-controlled essays so images and annotations breathe in equal measure.',
    deliverables: ['Book Architecture', 'Grid & Typesetting', 'Duotone Prepress', 'Binding Direction'],
    specifications: '215 × 280 mm, 312 pp., Smyth-sewn hardcover',
    typefaces: 'Bricolage Grotesque & DM Sans',
    paperOrMedium: 'Munken Lynx Rough 120 gsm, natural bookcloth spine',
    outcome: 'First print run of 2,500 copies sold out within four months of the Basel exhibition opening.',
  },
  {
    id: 'abstract-forms-poster',
    index: '02',
    title: 'Abstract Forms — Gallery 9',
    client: 'Museum für Gestaltung annex',
    discipline: 'Poster',
    year: '2026',
    location: 'Zurich',
    image: '/src/assets/images/work_exhibition_poster_1798199403316.jpg',
    imageAlt: 'Vertical cobalt, obsidian, and alabaster geometric exhibition poster mounted on a pale gallery wall',
    aspectClass: 'aspect-[3/4]',
    summary: 'Exhibition poster series and spatial titling exploring counter-form and folded planes.',
    overview:
      'A three-color screenprint suite produced in the F4 Swiss Weltformat. Rather than illustrating individual artworks, the posters translate the gallery floor plan into interlocking positive and negative arcs that shift rhythm as visitors walk the corridor.',
    deliverables: ['Weltformat Poster Series', 'Wayfinding Graphics', 'Exhibition Title Wall', 'Digital Invite'],
    specifications: '895 × 1280 mm (F4), 3-spot silkscreen',
    typefaces: 'Bricolage Grotesque',
    paperOrMedium: 'Uncoated poster stock 150 gsm, matte pigment inks',
    outcome: 'Selected for the 100 Beste Plakate D-A-CH shortlist and acquired into the permanent poster archive.',
  },
  {
    id: 'structura-identity',
    index: '03',
    title: 'Structura Architects',
    client: 'Structura Studio GmbH',
    discipline: 'Identity',
    year: '2025',
    location: 'Vienna',
    image: '/src/assets/images/work_ceramic_identity_1798199405036.jpg',
    imageAlt: 'Blind-debossed cotton business cards with cobalt edges alongside a gray archival folder and linen notebook',
    aspectClass: 'aspect-[4/3]',
    summary: 'Tactile visual identity and architectural specification system for a timber practice.',
    overview:
      'Drawing from structural drafting instruments and scale rulers, the system pairs restrained blind-debossed wordmarks with saturated cobalt edge painting—an unmistakable physical signal tucked inside folders, site plans, and project dossiers.',
    deliverables: ['Visual Identity', 'Stationery Suite', 'Project Dossier System', 'Digital Guidelines'],
    specifications: '600 gsm duplex cotton cards, foil-free deboss',
    typefaces: 'Bricolage Grotesque & DM Sans',
    paperOrMedium: 'Gmund Cotton Max White with Pantone 286 U painted edge',
    outcome: 'Adopted across three European competition bids resulting in two civic library commissions.',
  },
  {
    id: 'isla-apothecary',
    index: '04',
    title: 'Isla Editions',
    client: 'Isla Botanical Laboratory',
    discipline: 'Packaging',
    year: '2025',
    location: 'Copenhagen',
    image: '/src/assets/images/work_botanical_packaging_1798199401131.jpg',
    imageAlt: 'Frosted amber and clear glass fragrance bottles with cotton paper grid labels on concrete plinth',
    aspectClass: 'aspect-[4/3]',
    summary: 'Structural glass vessels and modular coordinate labels for small-batch botanical fragrances.',
    overview:
      'Each fragrance carries a four-by-four coordinate matrix mapped to its botanical extraction profile. Minimal typographic hierarchy removes decorative excess so the interplay of frosted glass, amber tint, and tactile cotton paper leads the shelf presence.',
    deliverables: ['Packaging Architecture', 'Label System', 'Outer Carton Die-line', 'Art Direction'],
    specifications: '100 ml heavy-base flacon, uncoated cotton label',
    typefaces: 'DM Sans',
    paperOrMedium: 'Fedrigoni Tintoretto Gesso with matte black anodized cap',
    outcome: 'Launched in 18 independent museum shops and design stockists across Northern Europe.',
  },
  {
    id: 'wave-relief-vinyl',
    index: '05',
    title: 'Wave Relief — Archival LP',
    client: 'Serene Sounds Records',
    discipline: 'Packaging',
    year: '2024',
    location: 'Berlin',
    image: '/src/assets/images/work_vinyl_sleeve_1798199404985.jpg',
    imageAlt: 'Embossed monochrome wave relief 12-inch vinyl record jacket with fine cobalt accent line on pale linen',
    aspectClass: 'aspect-[4/3]',
    summary: 'Sculptural blind-embossed gatefold sleeve for a chamber electro-acoustic double LP.',
    overview:
      'Acoustic waveforms from the opening movement were simplified into seven concentric relief ridges stamped directly into heavyweight uncoated board. A single hairline of cobalt ink traces the harmonic pivot across the entire front panel.',
    deliverables: ['LP Sleeve & Spine System', 'Center Label Typography', 'Liner Notes Booklet', 'Press Stills'],
    specifications: '315 × 315 mm, 180 g heavyweight vinyl pressing',
    typefaces: 'DM Sans',
    paperOrMedium: '350 gsm dyed-through board, multi-level brass emboss die',
    outcome: 'Featured in It’s Nice That’s annual print round-up and nominated for Best Vinyl Packaging.',
  },
];

export const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    id: 'helvetia-journal',
    year: '2026',
    title: 'Issue 14: Silent Thresholds',
    client: 'Werk & Form Journal',
    discipline: 'Editorial',
    format: '164 pp. quarterly',
    location: 'Zurich',
    note: 'Complete editorial redesign including footnote index system, cover series, and bilingual German–English column synchronization.',
  },
  {
    id: 'keller-optics',
    year: '2025',
    title: 'Keller Optical Instruments',
    client: 'Keller AG',
    discipline: 'Identity',
    format: 'Rebrand & packaging',
    location: 'Bern',
    note: 'Refreshed wordmark, technical calibration cards, and matte aluminum instrument stencil guidelines for an optical workshop.',
  },
  {
    id: 'triennale-type',
    year: '2025',
    title: 'Nocturne Lecture Posters',
    client: 'Angewandte Public Lectures',
    discipline: 'Poster',
    format: 'Set of 6 A1 posters',
    location: 'Vienna',
    note: 'Two-color risograph campaign pairing stark condensed dates with stepped geometric rhythm across campus notice boards.',
  },
  {
    id: 'sola-ceramics',
    year: '2024',
    title: 'Sola Tableware Catalogue',
    client: 'Studio Sola',
    discipline: 'Editorial',
    format: '96 pp. softcover',
    location: 'Milan',
    note: 'Exposed Smyth-sewn lookbook documenting glazed stoneware silhouettes photographed in north-facing Milanese daylight.',
  },
  {
    id: 'alpen-roasters',
    year: '2024',
    title: 'Nordwand Single-Origin Tins',
    client: 'Nordwand Coffee',
    discipline: 'Packaging',
    format: 'Tin & sleeve system',
    location: 'Innsbruck',
    note: 'Refillable matte steel canisters with color-coded tasting cards printed on 100% post-consumer cotton rag.',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    number: '01.',
    title: 'Brand Identity Systems',
    description:
      'Distinctive typographic marks, grid logic, color systems, and physical guidelines built to age gracefully across print and screen.',
  },
  {
    number: '02.',
    title: 'Editorial & Book Design',
    description:
      'Architectural monographs, exhibition catalogues, and independent journals directed from initial pacing through press-checking.',
  },
  {
    number: '03.',
    title: 'Packaging & Material Direction',
    description:
      'Tactile vessels, record editions, and paper-forward product systems guided by embossing, dyeing, and honest raw stock.',
  },
  {
    number: '04.',
    title: 'Poster & Exhibition Graphics',
    description:
      'Swiss Weltformat posters, gallery wall typography, and understated wayfinding for museums and cultural institutions.',
  },
];

export const RECOGNITION_LIST = [
  { year: '2026', honor: '100 Beste Plakate D-A-CH Shortlist', project: 'Abstract Forms' },
  { year: '2025', honor: 'Type Directors Club Certificate of Excellence', project: 'Minimalist Structures' },
  { year: '2025', honor: 'Swiss Federal Design Award Nominee', project: 'Werk & Form' },
  { year: '2024', honor: 'Most Beautiful Swiss Books — Finalist', project: 'Sola Catalogue' },
];

export const TESTIMONIAL = {
  quote:
    'Nadia brings rare structural discipline to cultural publishing. Her grid choices allowed our archival photographs to speak more clearly, and the finished monograph sold out before the exhibition closed.',
  author: 'Dr. Martin Lindner',
  role: 'Chief Curator, Kunsthalle Press Basel',
};

export const STUDIO_EMAIL = 'studio@nadiakovacs.design';
