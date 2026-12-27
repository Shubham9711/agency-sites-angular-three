/**
 * "Seven Rooms" - the narrative spine of this design.
 *
 * The visitor walks the floor of the firm. Each service pillar is a room you
 * can see into: the room where that work actually happens, rendered in 3D and
 * animated by scroll position.
 *
 * Station `slug` matches the service slug in `data/services.ts`, so the story
 * layer and the content layer stay in step without duplicating copy.
 *
 * `image` is a real photograph for the room. Every URL must be verified to
 * load before it ships - a broken image is worse than no image.
 */

export type SceneKey =
  | "training"
  | "warroom"
  | "engine"
  | "workshop"
  | "opswall"
  | "growthboard"
  | "ledger";

export type Hotspot = {
  id: string;
  label: string;
  body: string;
  /** Screen-space anchor as a percentage of the stage, so it tracks the model. */
  x: number;
  y: number;
};

export type StationImage = {
  src: string;
  alt: string;
  /** Attribution line; required by both Unsplash and Pexels licences. */
  credit: string;
  /** Intrinsic size of the served file, so a plate can match its own ratio
   *  exactly and never crop the subject. Verified against the served JPEG. */
  w: number;
  h: number;
};

export type Station = {
  slug: string;
  n: string;
  scene: SceneKey;
  accent: string;
  /** The room, e.g. "The War Room". */
  chapter: string;
  /** The business name, e.g. "AI education". */
  pillar: string;
  /** One line of framing, set in the serif. */
  line: string;
  /** Two beats of narration, revealed as the room is entered. */
  beats: string[];
  /** The turn from room to offer. */
  bridge: string;
  hotspots: Hotspot[];
  cta: string;
  image?: StationImage;
};

export const JOURNEY_INTRO = {
  kicker: "SEVEN ROOMS",
  line: "Most consultancies sell you the deck. We show you the floor.",
  body: "Seven rooms, one engagement. Walk through to see where each piece of work actually happens, or jump to any room from the rail.",
  hint: "Scroll to walk the floor",
};

export const JOURNEY_OUTRO = {
  line: "Every room on this floor is one you can stand in.",
  body: "Engagements start small and specific: a cohort, a sprint, an audit. Tell us which room you need and we will tell you what it costs.",
  cta: "Start where you are",
};

export const STATIONS: Station[] = [
  {
    slug: "ai-education",
    n: "01",
    scene: "training",
    accent: "#e8c07a",
    chapter: "The Training Room",
    pillar: "AI education",
    line: "The cheapest room to start in, and the one most firms skip.",
    beats: [
      "Screens come up. Seats fill. The material on the board is your work, not a generic course.",
      "Most AI training teaches the tool and skips the judgement.",
    ],
    bridge:
      "We run cohorts on your own workflows: the prompts your team will really write, the data they are allowed to touch, and the places a model should not be trusted.",
    hotspots: [
      {
        id: "cohorts",
        label: "Cohorts",
        body: "Separate tracks for non-technical staff, analysts and engineers, so nobody sits through the wrong material.",
        x: 32,
        y: 42,
      },
      {
        id: "mentoring",
        label: "1-1 mentoring",
        body: "One-to-one sessions, bookable online, for individuals and for the internal champion who will carry the practice.",
        x: 63,
        y: 58,
      },
      {
        id: "institutions",
        label: "Institutions",
        body: "University curriculum partnerships and case-study-driven programmes for schools.",
        x: 48,
        y: 74,
      },
    ],
    cta: "Plan a cohort",
    image: {
      src: "https://images.pexels.com/photos/5324985/pexels-photo-5324985.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A trainer standing at a flip chart sketching a curve while three colleagues watch from a wooden table, warm brick wall behind.",
      credit: "Photo by Anna Shvets on Pexels",
      w: 1200,
      h: 800,
    },
  },
  {
    slug: "ai-consulting",
    n: "02",
    scene: "warroom",
    accent: "#f0b860",
    chapter: "The War Room",
    pillar: "AI consulting",
    line: "Where the expensive mistakes get caught, before they are paid for.",
    beats: [
      "Options go up on the wall. Each one gets a number against it, and most of them get crossed out.",
      "The costly error in AI is not the wrong model. It is the wrong problem.",
    ],
    bridge:
      "A discovery sprint scores your candidate use cases on value against effort, says plainly which ones to leave alone, and ends with a costed roadmap you keep either way.",
    hotspots: [
      {
        id: "discovery",
        label: "Discovery",
        body: "We interview the people doing the work, trace where time and money leak, and inventory the data you actually hold.",
        x: 28,
        y: 36,
      },
      {
        id: "scoring",
        label: "Value scoring",
        body: "Each candidate gets an expected benefit, an effort estimate and a verdict. Some get a clear do-not-build.",
        x: 70,
        y: 46,
      },
      {
        id: "governance",
        label: "Governance",
        body: "What data may be used, where it may travel, what gets logged, and who signs off. Scoped in week one.",
        x: 52,
        y: 70,
      },
    ],
    cta: "Book a discovery call",
    image: {
      src: "https://images.pexels.com/photos/8369249/pexels-photo-8369249.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "Two colleagues working late across a wooden desk under a chrome desk lamp, papers and a laptop between them in a dark office.",
      credit: "Photo by cottonbro studio on Pexels",
      w: 1200,
      h: 800,
    },
  },
  {
    slug: "data-science-engineering",
    n: "03",
    scene: "engine",
    accent: "#3fae9a",
    chapter: "The Engine Room",
    pillar: "Data science & engineering",
    line: "Nobody photographs this room. It decides whether anything else works.",
    beats: [
      "Racks, pipelines, schedules. Data moving on a path somebody designed on purpose.",
      "Most failed data projects fail here, in the plumbing, not in the algorithm.",
    ],
    bridge:
      "Architecture, pipelines, cloud, models and the dashboards leadership actually reads, with governance and data quality attached. This is the practice the firm was built on.",
    hotspots: [
      {
        id: "architecture",
        label: "Architecture",
        body: "Sources audited, definitions resolved, and the design agreed before a line of modelling code. What is a customer, a sale, a month.",
        x: 26,
        y: 58,
      },
      {
        id: "models",
        label: "Models",
        body: "Start with the simplest model that could work, then earn every extra layer of complexity against a measured benchmark.",
        x: 56,
        y: 40,
      },
      {
        id: "monitoring",
        label: "Deployment",
        body: "Deployment, monitoring and drift alerts, surfaced in the system your team already opens each morning.",
        x: 76,
        y: 64,
      },
    ],
    cta: "Scope a data project",
    image: {
      src: "https://images.pexels.com/photos/36713440/pexels-photo-36713440.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A dark office at night with one desk lamp lighting a single workstation, two colleagues reviewing a screen, city lights beyond the window.",
      credit: "Photo by Vitaly Gariev on Pexels",
      w: 1200,
      h: 675,
    },
  },
  {
    slug: "web-app-development",
    n: "04",
    scene: "workshop",
    accent: "#6fb3c4",
    chapter: "The Workshop",
    pillar: "Web & app development",
    line: "Where the thing itself gets made, in pieces you can review.",
    beats: [
      "Screens assemble. Desktop, tablet, handset. A preview link every fortnight rather than a reveal at the end.",
      "Plenty of agencies can ship a website. Fewer wire one properly to the data behind it.",
    ],
    bridge:
      "Websites, applications, mobile apps and internal tools, instrumented from day one so you can see how they perform. You own the code and the accounts.",
    hotspots: [
      {
        id: "design",
        label: "Design",
        body: "Flows, wireframes and interface design signed off before code, with the success measures written down.",
        x: 30,
        y: 44,
      },
      {
        id: "increments",
        label: "Fortnightly builds",
        body: "Short cycles with a live preview link. Scope changes get costed openly instead of quietly absorbed.",
        x: 66,
        y: 38,
      },
      {
        id: "handover",
        label: "Handover",
        body: "Documentation, access, training and a maintenance plan. The repository and hosting accounts are yours.",
        x: 50,
        y: 72,
      },
    ],
    cta: "Scope a build",
    image: {
      src: "https://images.pexels.com/photos/8369211/pexels-photo-8369211.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A workbench of desks at night, two chrome lamps throwing warm pools of light over files, equipment and a working pair of hands.",
      credit: "Photo by cottonbro studio on Pexels",
      w: 1200,
      h: 800,
    },
  },
  {
    slug: "amc-digital-products",
    n: "05",
    scene: "opswall",
    accent: "#d98c55",
    chapter: "The Operations Wall",
    pillar: "AMC for digital products",
    line: "The room that is boring on purpose, and expensive to be without.",
    beats: [
      "Status tiles, uptime, queues. One tile turns amber, and somebody is already on it.",
      "Dependencies go stale, certificates expire, models drift, and the person who built the dashboard leaves.",
    ],
    bridge:
      "An annual maintenance contract puts a named team behind your product: monitored, patched, backed up, and improved a little every month, for a fee you can budget a year ahead.",
    hotspots: [
      {
        id: "healthcheck",
        label: "Health check",
        body: "A free audit of versions, vulnerabilities, backups and monitoring gaps. You keep the report either way.",
        x: 24,
        y: 50,
      },
      {
        id: "patching",
        label: "Patch & monitor",
        body: "Uptime, errors and performance watched; security patches and dependency updates applied on a cadence.",
        x: 58,
        y: 36,
      },
      {
        id: "drift",
        label: "Model upkeep",
        body: "Drift monitoring, retraining and report upkeep, because a dashboard that quietly goes wrong is worse than none.",
        x: 74,
        y: 62,
      },
    ],
    cta: "Get an AMC quote",
    image: {
      src: "https://images.pexels.com/photos/30692441/pexels-photo-30692441.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "An operator alone in a dim monitoring room, seated at a long desk in front of a row of screens showing live feeds.",
      credit: "Photo by AMORIE SAM on Pexels",
      w: 1200,
      h: 800,
    },
  },
  {
    slug: "growth-marketing",
    n: "06",
    scene: "growthboard",
    accent: "#d9735f",
    chapter: "The Growth Board",
    pillar: "Growth marketing",
    line: "Where spend is argued about with evidence instead of opinion.",
    beats: [
      "A funnel, a map of where demand came from, and a log of every test and what it settled.",
      "Knowing which half of the spend worked is an attribution problem, not a creative one.",
    ],
    bridge:
      "Measurement first, then spend. Events, conversion definitions and attribution agreed and tested, then campaigns run against them with a decision rule written before launch.",
    hotspots: [
      {
        id: "instrument",
        label: "Instrument",
        body: "Fix the measurement before the campaigns. Without it, every later number is a guess.",
        x: 30,
        y: 40,
      },
      {
        id: "test",
        label: "Small bets",
        body: "A handful of audience and message tests at modest budget, each with its read and its decision rule set in advance.",
        x: 62,
        y: 54,
      },
      {
        id: "scale",
        label: "Fund winners",
        body: "Move budget to what proved out, cut what did not, and keep a documented log of what was learned.",
        x: 78,
        y: 34,
      },
    ],
    cta: "Review your funnel",
    image: {
      src: "https://images.pexels.com/photos/8369255/pexels-photo-8369255.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "Two colleagues in shirtsleeves in a dim office at the end of the day, lamps lit on the desk and a board of pinned notes and clippings behind them.",
      credit: "Photo by cottonbro studio on Pexels",
      w: 1200,
      h: 800,
    },
  },
  {
    slug: "accounting-bookkeeping",
    n: "07",
    scene: "ledger",
    accent: "#c8a469",
    chapter: "The Ledger Room",
    pillar: "Accounting & bookkeeping",
    line: "Where the whole engagement finally has to add up.",
    beats: [
      "Balances close. The month is counted, and the cost of serving a customer stops being a guess.",
      "Most bookkeeping stops at a correct ledger and a monthly PDF.",
    ],
    bridge:
      "Books and compliance handled reliably, then turned into live MIS dashboards, automated reconciliation and cash-flow forecasting. Led by a founder with thirty years in retail and corporate banking.",
    hotspots: [
      {
        id: "books",
        label: "Clean books",
        body: "Bookkeeping, reconciliation, GST and TDS compliance, and payroll - the floor, handled without drama.",
        x: 28,
        y: 56,
      },
      {
        id: "mis",
        label: "Live MIS",
        body: "Monthly management reporting and dashboards: what moved, what it costs to serve a customer, where cash is going.",
        x: 60,
        y: 38,
      },
      {
        id: "cfo",
        label: "Virtual CFO",
        body: "Cash-flow forecasting, scenario planning and unit-economics review - CFO-grade thinking without a CFO salary.",
        x: 76,
        y: 60,
      },
    ],
    cta: "Talk about your books",
    image: {
      src: "https://images.pexels.com/photos/8371734/pexels-photo-8371734.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "Seen from above, two people work through ledgers, statements and ring binders on a wooden desk lit by two shaded lamps.",
      credit: "Photo by cottonbro studio on Pexels",
      w: 1200,
      h: 800,
    },
  },
];

export const getStation = (slug: string) => STATIONS.find((s) => s.slug === slug);
