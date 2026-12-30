export type InstagramTab = 'posts' | 'reels' | 'tagged';

export interface InstagramSlide {
  src: string;
  alt: string;
  /** Optional micro-label rendered inside the lightbox media pane for format context. */
  formatLabel?: string;
}

export interface InstagramComment {
  id: string;
  handle: string;
  avatar?: string;
  text: string;
  timeLabel: string;
}

export interface InstagramPost {
  id: string;
  shortLabel: string;
  tab: InstagramTab;
  slides: InstagramSlide[];
  caption: string;
  likesLabel: string;
  likesCount: number;
  dateLabel: string;
  isPanoramic?: boolean;
  /** When rendering a 3-tile continuous row spread in the profile grid. */
  panoramicSlice?: {
    bannerSrc: string;
    colIndex: 0 | 1 | 2;
  };
  /** Optional subtle "AI content" micro-label under author handle inside the modal. */
  aiContent?: boolean;
  comments?: InstagramComment[];
  /** Custom thumbnail for the grid cell; defaults to slides[0].src. */
  gridThumb?: string;
  /** Optional short view count overlay for Reels tab tiles. */
  viewsLabel?: string;
}

export interface InstagramHighlight {
  id: string;
  label: string;
  image: string;
  alt: string;
}

export interface InstagramProfile {
  handle: string;
  displayName: string;
  avatar: string;
  avatarAlt: string;
  postsStat: string;
  followersStat: string;
  followingStat: string;
  bioLines: string[];
  linkLabel: string;
  linkHref: string;
  brandWordmark: string;
  messageAvatars: string[];
}

/**
 * Editable profile metadata for the `/instagram-posts` showcase view.
 * Replace avatar, stats, bio, highlights, and links with your own details anytime.
 */
export const INSTAGRAM_PROFILE: InstagramProfile = {
  handle: 'cummins.debsoc',
  displayName: 'Cummins Debating Society',
  avatar: 'https://picsum.photos/id/64/300/300',
  avatarAlt: 'Cummins Debating Society circular profile avatar placeholder',
  postsStat: '9',
  followersStat: '1,043',
  followingStat: '16',
  bioLines: [
    'Tongue so sharp it cuts through authority',
    'Editorial posts, campaign carousels & archive spreads',
  ],
  linkLabel: 'forms.gle/APJ1yR5SNFY7zCae8',
  linkHref: '#instagram-link',
  brandWordmark: 'Instagram',
  messageAvatars: [
    'https://picsum.photos/id/65/64/64',
    'https://picsum.photos/id/91/64/64',
    'https://picsum.photos/id/177/64/64',
  ],
};

/**
 * Circular highlight bubbles rendered under the profile bio.
 * Swap `image` and `label` freely without editing component code.
 */
export const INSTAGRAM_HIGHLIGHTS: InstagramHighlight[] = [
  {
    id: 'hl-2025-26',
    label: "2025–26'",
    image: 'https://picsum.photos/id/1015/180/180',
    alt: 'Highlight cover placeholder for 2025–26',
  },
  {
    id: 'hl-sarvodaya-2',
    label: 'Sarvodaya 2...',
    image: 'https://picsum.photos/id/1016/180/180',
    alt: 'Highlight cover placeholder for Sarvodaya 2',
  },
  {
    id: 'hl-sarvodaya-1',
    label: 'Sarvodaya 1.0',
    image: 'https://picsum.photos/id/1025/180/180',
    alt: 'Highlight cover placeholder for Sarvodaya 1.0',
  },
  {
    id: 'hl-chakrya-2',
    label: 'Chakrya 2.0',
    image: 'https://picsum.photos/id/1039/180/180',
    alt: 'Highlight cover placeholder for Chakrya 2.0',
  },
  {
    id: 'hl-dhyeya-5',
    label: 'Dhyeya 5',
    image: 'https://picsum.photos/id/1043/180/180',
    alt: 'Highlight cover placeholder for Dhyeya 5',
  },
  {
    id: 'hl-goonj-24',
    label: "#Goonj'24",
    image: 'https://picsum.photos/id/1050/180/180',
    alt: 'Highlight cover placeholder for Goonj 24',
  },
  {
    id: 'hl-reason-speaks',
    label: 'ReasonSpeaks',
    image: 'https://picsum.photos/id/1069/180/180',
    alt: 'Highlight cover placeholder for ReasonSpeaks',
  },
];

// Panoramic 12:5 wide placeholder banners (splits seamlessly across 3 adjacent 4:5 grid tiles)
const PANORAMA_GOONJ = 'https://picsum.photos/id/1018/1500/625';
const PANORAMA_MOSAIC = 'https://picsum.photos/id/1044/1500/625';
const PANORAMA_FINALE = 'https://picsum.photos/id/1056/1500/625';

/**
 * Structured Instagram posts & carousels for `/instagram-posts`.
 * - Each `panoramicSlice` splits one wide 12:5 banner across 3 seamless 4:5 tiles.
 * - Replace `slides`, `gridThumb`, `panoramicSlice.bannerSrc`, captions, and metadata
 *   with your real assets anytime without touching layout or modal components.
 */
export const INSTAGRAM_POSTS: InstagramPost[] = [
  // Row 1 — 3-tile panoramic spread ("Goonj")
  {
    id: 'goonj-panel-3',
    shortLabel: 'Goonj Panel 3',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_GOONJ, colIndex: 0 },
    slides: [
      {
        src: 'https://picsum.photos/id/1018/900/1125',
        alt: 'Goonj campaign spread — slide 1 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1019/900/1125',
        alt: 'Goonj campaign spread — slide 2 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1020/900/1125',
        alt: 'Goonj campaign spread — slide 3 placeholder',
      },
    ],
    caption:
      'Goonj brings voices together across rooms, arguments, and perspectives. Replace this placeholder copy with your campaign story and design notes.',
    likesLabel: 'and 48 others',
    likesCount: 48,
    dateLabel: 'November 26',
    comments: [
      {
        id: 'c-g3-1',
        handle: 'editorial.archive',
        avatar: 'https://picsum.photos/id/65/64/64',
        text: 'Love the seamless horizontal framing across all three tiles.',
        timeLabel: '2d',
      },
    ],
  },
  {
    id: 'goonj-panel-2',
    shortLabel: 'Goonj Panel 2',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_GOONJ, colIndex: 1 },
    slides: [
      {
        src: 'https://picsum.photos/id/1021/900/1125',
        alt: 'Goonj center title frame — slide 1 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1022/900/1125',
        alt: 'Goonj center title frame — slide 2 placeholder',
      },
    ],
    caption:
      'Center panel of the Goonj three-tile announcement grid. Swap in your poster artwork or multi-slide carousel deck.',
    likesLabel: 'and 53 others',
    likesCount: 53,
    dateLabel: 'November 26',
  },
  {
    id: 'goonj-panel-1',
    shortLabel: 'Goonj Panel 1',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_GOONJ, colIndex: 2 },
    slides: [
      {
        src: 'https://picsum.photos/id/1024/900/1125',
        alt: 'Goonj right frame — slide 1 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1025/900/1125',
        alt: 'Goonj right frame — slide 2 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1027/900/1125',
        alt: 'Goonj right frame — slide 3 placeholder',
      },
    ],
    caption:
      'Opening slide of the Goonj grid triptych — bold serif titling layered across warm collage texture.',
    likesLabel: 'and 61 others',
    likesCount: 61,
    dateLabel: 'November 25',
  },

  // Row 2 — 3-tile panoramic spread ("The Mosaic of Tradition")
  {
    id: 'mosaic-panel-1',
    shortLabel: 'Mosaic Left',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_MOSAIC, colIndex: 0 },
    aiContent: true,
    slides: [
      {
        src: 'https://picsum.photos/id/1044/900/1125',
        alt: 'Mosaic of Tradition — left slide placeholder',
        formatLabel: 'Carousel · 1/4',
      },
      {
        src: 'https://picsum.photos/id/1047/900/1125',
        alt: 'Mosaic of Tradition — regional illustration slide 2 placeholder',
        formatLabel: 'Carousel · 2/4',
      },
      {
        src: 'https://picsum.photos/id/1048/900/1125',
        alt: 'Mosaic of Tradition — festival detail slide 3 placeholder',
        formatLabel: 'Carousel · 3/4',
      },
      {
        src: 'https://picsum.photos/id/1049/900/1125',
        alt: 'Mosaic of Tradition — closing slide 4 placeholder',
        formatLabel: 'Carousel · 4/4',
      },
    ],
    caption:
      'India brings a thousand ways to shine, yet one light brings us all together. From one corner of India to another, traditions change but the warmth remains the same.',
    likesLabel: 'and 42 others',
    likesCount: 42,
    dateLabel: 'November 28',
    comments: [
      {
        id: 'c-m1-1',
        handle: 'studio.notes',
        avatar: 'https://picsum.photos/id/91/64/64',
        text: 'The color palette carries through every carousel slide cleanly.',
        timeLabel: '5d',
      },
    ],
  },
  {
    id: 'mosaic-panel-2',
    shortLabel: 'Mosaic Center',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_MOSAIC, colIndex: 1 },
    aiContent: true,
    slides: [
      {
        src: 'https://picsum.photos/id/1051/900/1125',
        alt: 'Mosaic center panel — slide 1 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1052/900/1125',
        alt: 'Mosaic center panel — slide 2 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1053/900/1125',
        alt: 'Mosaic center panel — slide 3 placeholder',
      },
    ],
    caption:
      'Rooted in rituals and adorned with folk motifs, each slide celebrates craft, light, and storytelling carried across generations.',
    likesLabel: 'and 49 others',
    likesCount: 49,
    dateLabel: 'November 28',
  },
  {
    id: 'mosaic-panel-3',
    shortLabel: 'Mosaic Right',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_MOSAIC, colIndex: 2 },
    aiContent: true,
    slides: [
      {
        src: 'https://picsum.photos/id/1054/900/1125',
        alt: 'Mosaic right panel — slide 1 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1055/900/1125',
        alt: 'Mosaic right panel — slide 2 placeholder',
      },
      {
        src: 'https://picsum.photos/id/1057/900/1125',
        alt: 'Mosaic right panel — slide 3 placeholder',
      },
    ],
    caption:
      'Draped in warm tones and glowing borders, this closing spread ties the three-part panorama together across the profile grid.',
    likesLabel: 'and 44 others',
    likesCount: 44,
    dateLabel: 'November 28',
  },

  // Row 3 — 3-tile panoramic spread ("Until We Meet")
  {
    id: 'finale-panel-1',
    shortLabel: 'Finale Left',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_FINALE, colIndex: 0 },
    slides: [
      {
        src: 'https://picsum.photos/id/1056/900/1125',
        alt: 'Team portrait finale — left frame placeholder',
      },
      {
        src: 'https://picsum.photos/id/1058/900/1125',
        alt: 'Behind the scenes — slide 2 placeholder',
      },
    ],
    caption:
      "One for the books, wouldn't change a thing. Placeholder caption ready for your final group portrait or edition wrap-up.",
    likesLabel: 'and 76 others',
    likesCount: 76,
    dateLabel: 'July 17',
    comments: [
      {
        id: 'c-f1-1',
        handle: 'campus.press',
        avatar: 'https://picsum.photos/id/177/64/64',
        text: 'Such a memorable season close.',
        timeLabel: '23w',
      },
    ],
  },
  {
    id: 'finale-panel-2',
    shortLabel: 'Finale Center',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_FINALE, colIndex: 1 },
    slides: [
      {
        src: 'https://picsum.photos/id/1059/900/1125',
        alt: 'Team portrait finale — center frame placeholder',
      },
      {
        src: 'https://picsum.photos/id/1060/900/1125',
        alt: 'Event stills — slide 2 placeholder',
      },
    ],
    caption: 'Until we meet in another place and time. Swap with your own high-res carousel stills.',
    likesLabel: 'and 82 others',
    likesCount: 82,
    dateLabel: 'July 17',
  },
  {
    id: 'finale-panel-3',
    shortLabel: 'Finale Right',
    tab: 'posts',
    isPanoramic: true,
    panoramicSlice: { bannerSrc: PANORAMA_FINALE, colIndex: 2 },
    slides: [
      {
        src: 'https://picsum.photos/id/1062/900/1125',
        alt: 'Team portrait finale — right frame placeholder',
      },
    ],
    caption: 'Closing frame of the three-tile team portrait banner.',
    likesLabel: 'and 68 others',
    likesCount: 68,
    dateLabel: 'July 17',
  },

  // Reels tab showcase placeholders
  {
    id: 'reel-01',
    shortLabel: 'Stage Recap Reel',
    tab: 'reels',
    viewsLabel: '4.2K',
    slides: [
      {
        src: 'https://picsum.photos/id/1067/720/1280',
        alt: 'Stage recap reel cover placeholder',
        formatLabel: 'Reel',
      },
    ],
    caption: 'Quick highlight reel placeholder from the main finals weekend.',
    likesLabel: 'and 114 others',
    likesCount: 114,
    dateLabel: 'October 12',
  },
  {
    id: 'reel-02',
    shortLabel: 'Teaser Cut',
    tab: 'reels',
    viewsLabel: '2.9K',
    slides: [
      {
        src: 'https://picsum.photos/id/1068/720/1280',
        alt: 'Motion teaser reel cover placeholder',
        formatLabel: 'Reel',
      },
    ],
    caption: 'Kinetic type teaser cut prepared for the opening announcement.',
    likesLabel: 'and 89 others',
    likesCount: 89,
    dateLabel: 'September 29',
  },
  {
    id: 'reel-03',
    shortLabel: 'Behind the Scenes',
    tab: 'reels',
    viewsLabel: '1.8K',
    slides: [
      {
        src: 'https://picsum.photos/id/1070/720/1280',
        alt: 'Behind the scenes reel cover placeholder',
        formatLabel: 'Reel',
      },
    ],
    caption: 'From print proofs to final installation — a compact BTS cut.',
    likesLabel: 'and 67 others',
    likesCount: 67,
    dateLabel: 'September 10',
  },
];
