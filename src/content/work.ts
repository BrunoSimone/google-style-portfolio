/**
 * Everything printed on the film edges is real data about the work.
 * Never add clients, pieces, views or numbers that do not exist.
 */

export type Format = "9:16" | "16:9";

export type Piece = {
  /** running catalog number, printed as the first edge number */
  catalog: string;
  piece: string;
  part: string;
  format: Format;
  /** final running time, mm:ss */
  duration: string;
  /** unlisted YouTube link for the full piece with sound, once uploaded */
  youtube?: string;
};

/**
 * Aeon Arcana (Bruno, 28/11): one tarot reading for the client, four delivered parts, two per pile.
 * It replaced Pick a pile, the earlier series for the same client, everywhere on the site.
 */
export const aeonParts: Piece[] = [
  { catalog: "BS 0011", piece: "Aeon Arcana", part: "Pile 1 · 1/2", format: "9:16", duration: "01:37" },
  { catalog: "BS 0012", piece: "Aeon Arcana", part: "Pile 1 · 2/2", format: "9:16", duration: "01:59" },
  { catalog: "BS 0013", piece: "Aeon Arcana", part: "Pile 2 · 1/2", format: "9:16", duration: "01:51" },
  { catalog: "BS 0014", piece: "Aeon Arcana", part: "Pile 2 · 2/2", format: "9:16", duration: "01:41" },
];

export function edgeLine(p: Piece): string[] {
  return [p.catalog, p.piece, p.part, p.format, p.duration];
}

/** the other pieces on the home (Bruno, 24/11): Roller Pro and Félicette */
export const rollerShort: Piece = { catalog: "BS 0008", piece: "Roller Pro", part: "Short", format: "9:16", duration: "00:56" };
export const rollerLong: Piece = { catalog: "BS 0009", piece: "Roller Pro", part: "Long", format: "16:9", duration: "04:29" };
export const felicettePiece: Piece = { catalog: "BS 0010", piece: "Félicette", part: "1/1", format: "9:16", duration: "01:40" };
/** Historical Animals Nº 02 (Bruno, 29/11) */
export const cherAmiPiece: Piece = { catalog: "BS 0015", piece: "Cher Ami", part: "1/1", format: "9:16", duration: "02:06" };

/**
 * The reel of the home's video section (Bruno, 24/11): a few seconds of every selected piece,
 * interleaved, cut by scripts/media/encode-hook.sh (keep both lists in sync). Each cut is one
 * frame of the strip; the strip advances one frame per cut.
 */
export const HOOK_CUT_SECONDS = 3.5;

export type HookCut = {
  frame: string;
  piece: Piece;
  /** source timecode inside the delivered piece */
  sourceTc: string;
  poster: string;
};

const a = aeonParts;
export const hookCuts: HookCut[] = [
  { frame: "01", piece: a[0], sourceTc: "00:17", poster: "/media/hook/cut-01.webp" },
  { frame: "02", piece: rollerShort, sourceTc: "00:30", poster: "/media/hook/cut-02.webp" },
  { frame: "03", piece: felicettePiece, sourceTc: "00:41", poster: "/media/hook/cut-03.webp" },
  { frame: "04", piece: a[1], sourceTc: "00:35", poster: "/media/hook/cut-04.webp" },
  { frame: "05", piece: rollerShort, sourceTc: "00:41", poster: "/media/hook/cut-05.webp" },
  { frame: "06", piece: felicettePiece, sourceTc: "00:54", poster: "/media/hook/cut-06.webp" },
  { frame: "07", piece: a[2], sourceTc: "00:24", poster: "/media/hook/cut-07.webp" },
];

export const hookVideo = {
  av1: "/media/hook/hook.webm",
  h264: "/media/hook/hook.mp4",
};

/* ───────────────────────────── the projects ─────────────────────────────
 * The home is the video landing (Bruno, 24/11): three projects, everything on the page, no
 * per-piece routes. Work is shown abstracted from who it was for: no client names, handles or
 * logos, except Aeon Arcana, named with their OK (Bruno, 26/11 and 28/11). Full pieces play with sound on request only; built by scripts/media/encode-work.sh.
 *
 * Copy marked `draft` was written by Claude from the project files (delivery notes, credits)
 * and waits for Bruno's corrections; nothing in it goes beyond those files.
 */

export type Note = { title: string; body: string };

export type Media = { poster: string; h264: string };
const work = (id: string, poster = id): Media => ({ poster: `/media/work/${poster}.webp`, h264: `/media/work/${id}.mp4` });

export type Cut = Media & { piece: Piece };
/** a frame of a story printed beside the player; tapping it plays that story from there */
export type Still = { story: number; at: number; tc: string; src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** facts printed on the edge above the title */
  edge: string[];
  line: string;
  /** required credits and licences, in small print under the project (one paragraph per piece) */
  credit?: string | string[];
  /** where it is published (the client's or Bruno's own channels), in the same small print (opens in a new tab) */
  published?: { label: string; href: string }[];
  draft: boolean;
};

/** a thumbnail made for a cut, shown as a still picture (not a link, not a player) */
export type Thumbnail = { piece: Piece; src: string; alt: string };

export const rollerPro: Project & {
  cuts: { short: Cut; long: Cut };
  /** Bruno, 01/12: one per cut, between the cuts and the before/after */
  thumbnails: Thumbnail[];
  beforeAfter: (Media & { label: string; duration: string })[];
} = {
  slug: "roller-pro",
  title: "Roller Pro",
  edge: ["BS 0008–0009", "Spec edit", "2 cuts", "9:16 + 16:9"],
  line: "A 1:09:10 product livestream, cut two ways: a 56-second vertical short and a 4:29 horizontal video.",
  credit: "Spec edit, not affiliated with Peak Design. Footage and photos © Peak Design. Music: «mohair» by shamgang (Epidemic Sound).",
  cuts: {
    short: { piece: rollerShort, ...work("roller-short") },
    long: { piece: rollerLong, ...work("roller-long") },
  },
  thumbnails: [
    {
      piece: rollerShort,
      src: "/media/work/roller-short-thumb.webp",
      alt: "Vertical thumbnail: «Roller Pro» in large white type over three Roller Pro suitcases, with a man from the livestream holding a microphone in front.",
    },
    {
      piece: rollerLong,
      src: "/media/work/roller-long-thumb.webp",
      alt: "Horizontal thumbnail: «Roller Pro» in large white type beside the green suitcase, with three people from the livestream cut out around it.",
    },
  ],
  beforeAfter: [
    { label: "Short", duration: "00:51", ...work("roller-ba-short") },
    { label: "Long", duration: "00:56", ...work("roller-ba-long") },
  ],
  draft: false, // approved by Bruno, 25/11
};

/**
 * `story` is the index in `historicalAnimals.stories`; `id` names the frame file (encode-work.sh).
 * `frame`, when given, is the second the picture comes from, and `at` where playback starts (and the
 * printed timecode): the frame shows the end of a scene, the tap plays it from its start.
 */
const still = (story: number, id: string, at: number, alt: string, frame = at): Still => {
  const sec = Math.floor(at);
  const tc = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  return { story, at, tc, src: `/media/work/${id}-${String(Math.floor(frame)).padStart(2, "0")}.webp`, alt };
};

/**
 * Historical Animals (Bruno, 28/11): Bruno's own channel, the last project on the home. Said in
 * passing that it is his («for my own channel»), never «personal project». Two stories so far
 * (29/11): one player (Cher Ami first) and five frames beside it, two of Félicette and three of
 * Cher Ami (Bruno's picks); a frame plays its story from there. More stories join as they are finished.
 */
export const historicalAnimals: Project & { stories: (Cut & { title: string })[]; first: number; stills: Still[] } = {
  slug: "historical-animals",
  title: "Historical Animals",
  edge: ["BS 0010 + 0015", "Animated stories", "2 stories", "9:16"],
  // draft (29/11): the first sentence was approved on 28/11; the second names both stories
  line: "Short animated stories about animals in history, written and edited for my own channel. So far: Félicette, the first cat in space, and Cher Ami, a pigeon of the First World War.",
  published: [
    { label: "Historical Animals on YouTube", href: "https://www.youtube.com/@thehistoricalanimals" },
    { label: "Historical Animals on TikTok", href: "https://www.tiktok.com/@thehistoricalanimals" },
  ],
  // from each delivery's CREDITOS.md (the CC BY and CC BY-SA credits are required)
  credit: [
    "Félicette. Archive: CERMA card, 1963 (public domain in the US). Earth from orbit: NASA. The Sydney Morning Herald, 20 Oct 1963. Felix the Cat (1919). Statue by Gill Parker, photo ISU / Photo Expression. Manila folder photo: allispossible.org.uk, CC BY 2.0, modified. Cat silhouettes: PhyloPic (CC0). Music and sound effects: Epidemic Sound.",
    "Cher Ami. Sources: Frank A. Blazich Jr., “Notre Cher Ami: The Enduring Myth and Memory of a Humble Pigeon”, The Journal of Military History 85:3 (2021); U.S. Army Signal Corps records; U.S. National Archives. Archive: U.S. National Archives (Whittlesey's message, Lost Battalion and Signal Corps photos). Library of Congress, Chronicling America (1919 newspapers). Cher Ami photos: Smithsonian National Museum of American History (CC0). Seal of the U.S. War Department and 1918 flags (public domain). Shell bursts on the Western Front, 1917–18 (public domain). Message tube photo: DavidMCEddy, CC BY-SA 4.0. Display case photo: Laura A. Macaluso, CC BY-SA 4.0, modified. Manila folder photo: allispossible.org.uk, CC BY 2.0, modified. Map data: Natural Earth. Pigeon silhouette: PhyloPic (CC0). Music and sound effects: Epidemic Sound.",
  ],
  stories: [
    { piece: felicettePiece, ...work("felicette"), title: "Félicette, the first cat in space" },
    { piece: cherAmiPiece, ...work("cher-ami"), title: "Cher Ami, a pigeon of the First World War" },
  ],
  /** the story in the player before any frame is tapped: Cher Ami, with its cover (Bruno, 29/11) */
  first: 1,
  stills: [
    still(0, "felicette", 49, "Earth from orbit, the flight's curve"),
    // the frame is 1:39 (Bruno's pick), the tap plays the closing card from 1:34, where it starts:
    // from 1:39 only a second was left (Bruno, 29/11)
    still(0, "felicette", 94, "Is a result worth a life? Animal cruelty or the price of science", 99),
    still(1, "cher-ami", 0, "The opening: a case file on Cher Ami, U.S. Army, 1918"),
    still(1, "cher-ami", 15, "Day three: shells start falling on the 308th Infantry"),
    still(1, "cher-ami", 42.4, "A map of the Argonne Forest: one way, back to the loft"),
  ],
  draft: true,
};

export const aeonArcana: Project & { parts: Cut[]; carried: string[]; beforeAfter: Media & { duration: string } } = {
  slug: "aeon-arcana",
  // client work, named with Aeon Arcana's OK (Bruno, 28/11); the title is the client (Bruno, 28/11)
  title: "Aeon Arcana",
  edge: ["BS 0011–0014", "Client work", "Series", "4 parts", "9:16"],
  // draft: from the delivery notes (eleven raw iPhone takes, 7:58, four parts, two per pile)
  line: "One tarot reading, recorded in eleven takes on an iPhone, cut into four vertical parts: two piles, two parts each.",
  // Bruno, 29/11: also Instagram and YouTube
  published: [
    { label: "Aeon Arcana on TikTok", href: "https://www.tiktok.com/@aeon_arcana" },
    { label: "Aeon Arcana on Instagram", href: "https://www.instagram.com/aeon_arcana/" },
    { label: "Aeon Arcana on YouTube", href: "https://www.youtube.com/@aeon_arcana" },
  ],
  /** what the edit did, from the delivery notes (Bruno, 28/11) */
  carried: ["Color", "Sound", "Motion graphics", "Captions", "Detail zooms"],
  /** all four play; each part's cover is its poster */
  parts: aeonParts.map((piece, i) => ({ piece, ...work(`aeon-${i < 2 ? 1 : 2}-${(i % 2) + 1}`) })),
  beforeAfter: { duration: "00:48", ...work("aeon-ba") },
  draft: true,
};

/* ───────────────────────────── webs ───────────────────────────── */

export type WebWork = {
  slug: string;
  title: string;
  /** what it is, printed on the edge */
  kind: string;
  url: string;
  /** host as printed */
  host: string;
  summary: string;
  stack: string[];
  /** screenshots of the live site, captured by scripts/media/capture-webs.sh */
  shots: { desktop: string; phone: string };
  context: string[];
  decisions: Note[];
  draft: boolean;
};

export const webs: WebWork[] = [
  {
    slug: "jubigestor",
    title: "JubiGestor",
    kind: "AI assistant",
    url: "https://www.jubigestor.xyz/",
    host: "jubigestor.xyz",
    summary: "A chat assistant that explains Argentine pension procedures in plain language, citing the official, dated source in every answer.",
    stack: ["Next.js 16", "React 19", "Tailwind v4", "FastAPI", "Postgres + pgvector", "Gemini"],
    shots: { desktop: "/media/web/jubigestor-desktop.webp", phone: "/media/web/jubigestor-phone.webp" },
    context: [
      "Pension procedures in Argentina are hard to follow, and the people who need them are often the least used to the web. JubiGestor answers questions in plain language from a curated corpus of official documentation, and says when that source was last updated.",
    ],
    decisions: [
      {
        title: "A guide, not an authority",
        body: "Answers are grounded in the official corpus with a relevance threshold. When the answer isn't there, it sends you to ANSES instead of guessing.",
      },
      {
        title: "The source before the answer",
        body: "Responses stream with the citations first, then the text, so where it comes from is on screen before what it says.",
      },
      {
        title: "Built for who reads it",
        body: "Adjustable large text, high contrast and a hyperlegible typeface.",
      },
      {
        title: "No lock-in to one model",
        body: "The language-model layer is provider-agnostic: Gemini, OpenAI or Claude through one setting.",
      },
    ],
    draft: true,
  },
  {
    slug: "canela",
    title: "Canela",
    kind: "Online store",
    url: "https://www.canela-store.com/",
    host: "canela-store.com",
    summary: "An online store for a studio of handcrafted glass, ceramics, mirrors and framed art.",
    stack: ["Next.js 16", "React 19", "Tailwind v4", "Sanity", "Neon PostgreSQL", "Mercado Pago"],
    shots: { desktop: "/media/web/canela-desktop.webp", phone: "/media/web/canela-phone.webp" },
    context: [
      "A small studio that makes its pieces by hand needed to sell them online without depending on a developer for every change. Customers browse the catalog, build a cart and pay through Mercado Pago.",
    ],
    decisions: [
      {
        title: "The studio owns its catalog",
        body: "Products, photos and stock live in Sanity Studio, so the owners update the shop themselves.",
      },
      {
        title: "Payments stay on the server",
        body: "Provider credentials and payment checks never reach the browser. Orders and payment state live in PostgreSQL, and the result page reads them from the server.",
      },
      {
        title: "Made to order, kept apart",
        body: "Pieces made to order can sit in the cart but not go to payment; direct-sale pieces use the checkout.",
      },
    ],
    draft: true,
  },
];

export const webBySlug = (slug: string) => webs.find((w) => w.slug === slug);

/** development experience, said in passing: companies and dates, never a count of years */
/** from Bruno's CV (25/11): companies, roles and dates, never a count of years */
export const experience = [
  { company: "WeCheck AI", role: "Full-stack developer", when: "Oct 2023 – Jul 2026" },
  { company: "Gol Ball", role: "Frontend developer", when: "Jan 2023 – Sep 2023" },
];

/* ───── how I work (the statement stays parked since /about was removed, 26/11) ───── */

/** approved by Bruno (signature) */
export const statement =
  "I set your style once: grade, type, subtitles, sound. Every video after that comes back faster, and looks like you.";

/**
 * How I work (Bruno, 26/11): four steps on the home, between the work and the close. No prices,
 * no turnaround numbers (step 02 stays numberless, Bruno 26/11), never the word «asynchronous».
 */
export const steps: Note[] = [
  { title: "Brief", body: "You send the footage and a few references, or just tell me what it's for." },
  { title: "First cut", body: "The whole piece, cut, graded and captioned in your style." },
  { title: "Two rounds of changes", body: "Included in every piece." },
  { title: "Delivery", body: "Ready-to-post MP4 for each platform, with a captions file (SRT) if you need one." },
];

/** the small line under the steps */
export const stepsFacts = ["English and Spanish", "Licensed music and sound effects (Epidemic Sound)"];
