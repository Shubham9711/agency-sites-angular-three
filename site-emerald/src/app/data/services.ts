import { COLORS } from "./site";

/**
 * The seven pillars. The five buckets on the live site plus the new services
 * collapse into these, so nothing is listed twice and every item gets a real
 * page instead of a bare name.
 *
 * `metrics` is the deliberate empty slot: each page has room for one checkable
 * number. Fill them from real engagements - do not invent them. Any entry left
 * as `pending: true` is hidden by the UI rather than shown as filler.
 */
export type Metric = { value: string; label: string; pending?: boolean };

export type Instrument =
  | "lattice"
  | "graph"
  | "pipeline"
  | "stack"
  | "orbit"
  | "funnel"
  | "ledger";

export type Service = {
  slug: string;
  index: string;
  accent: string;
  instrument: Instrument;
  /** Flagged true for the three services being launched now. */
  isNew?: boolean;

  // Home-page card
  label: string;
  cardTitle: string;
  cardBody: string;
  cardBullets: string[];
  cardLink: string;

  // Hero
  metaTitle: string;
  kicker: string;
  titleA: string;
  titleB: string;
  standfirst: string;
  description: string;
  heroCta: string;

  // Commercials
  engagement: string;
  startingShape: string;

  // Offerings
  offeringsTitleA: string;
  offeringsTitleB: string;
  offeringsBody: string;
  deliverables: string[];

  // Playbook
  playbookLabel: string;
  playbookTitleA: string;
  playbookTitleEm: string;
  playbookTitleB: string;
  playbookBody: string;
  steps: { tag: string; title: string; body: string }[];

  // Audience + proof
  audienceTitle: string;
  audienceBody: string;
  goals: string[];
  metrics: Metric[];
  faqs: { q: string; a: string }[];

  // Close
  ctaTitleA: string;
  ctaTitleB: string;
  ctaBody: string;
  footnote: string;
};

/** One accent per pillar, index-matched to the rooms in data/story.ts:
 * pale gold, lamplight amber, malachite, blued steel, copper, terracotta,
 * brass. Metals and jewels only - nothing in this set reads as foliage. */
export const SERVICE_ACCENTS = {
  education: "#e8c07a",
  consulting: "#f0b860",
  data: "#3fae9a",
  build: "#6fb3c4",
  amc: "#d98c55",
  growth: "#d9735f",
  finance: COLORS.northwind,
};

export const SERVICES: Service[] = [
  // --- 01 -------------------------------------------------------------------
  {
    slug: "ai-education",
    index: "01",
    accent: SERVICE_ACCENTS.education,
    instrument: "lattice",
    isNew: true,
    label: "TEACH / ENABLE",
    cardTitle: "AI education",
    cardBody:
      "Cohort training and one-to-one mentoring that leaves your people able to use AI on Monday, not just talk about it.",
    cardBullets: ["GenAI for working teams", "University & school programmes", "1-1 mentoring"],
    cardLink: "Explore AI education",

    metaTitle: "AI Education & Training",
    kicker: "PILLAR 01 - EDUCATION",
    titleA: "AI education that",
    titleB: "survives contact with real work.",
    standfirst:
      "Training built around your own tasks, data and tools, so the skill sticks after the session ends.",
    description:
      "Most AI training teaches the tool and skips the judgement. We run cohorts on your actual workflows: the prompts your team will really write, the data they are allowed to touch, the places a model should not be trusted. Delivered for corporates, universities, schools and individuals, and grounded in the GenAI curriculum we already publish openly.",
    heroCta: "Plan a cohort",

    engagement: "Per seat, or per cohort",
    startingShape: "A half-day diagnostic workshop, then a scoped cohort",

    offeringsTitleA: "Programmes for",
    offeringsTitleB: "every level of fluency.",
    offeringsBody:
      "From a board that needs to ask better questions to an analyst team that needs to ship with AI this quarter.",
    deliverables: [
      "GenAI foundations for non-technical teams",
      "Hands-on AI for analysts and engineers",
      "Executive and board briefings",
      "Corporate and technical training programmes",
      "University curriculum partnerships",
      "Case-study-driven education for schools",
      "1-1 mentoring and career guidance",
      "Regional culture and business etiquette training",
    ],

    playbookLabel: "HOW A COHORT RUNS",
    playbookTitleA: "From ",
    playbookTitleEm: "curiosity",
    playbookTitleB: "to competence in weeks.",
    playbookBody:
      "Every cohort is built backwards from the work your team is actually trying to do.",
    steps: [
      {
        tag: "01 / DIAGNOSE",
        title: "Find the real skill gap",
        body: "A short assessment of what your team does daily and where AI would genuinely save time. We cut the modules you do not need.",
      },
      {
        tag: "02 / TEACH",
        title: "Work on your own material",
        body: "Live sessions using your documents, your data shapes and your tooling. Exercises produce something your team keeps.",
      },
      {
        tag: "03 / EMBED",
        title: "Make it a habit",
        body: "Office hours, a prompt and pattern library, and a named internal champion so the practice outlives the training.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Teams that have paid for AI licences and are not yet getting value from them, and institutions building a credible curriculum.",
    goals: [
      "Teams actually using AI in daily work",
      "A shared internal standard for safe use",
      "Fewer stalled AI pilots",
      "Measurable hours returned per person",
    ],
    metrics: [
      { value: "", label: "Learners trained to date", pending: true },
      { value: "", label: "Average satisfaction score", pending: true },
    ],
    faqs: [
      {
        q: "Do you train non-technical teams?",
        a: "Yes, and it is most of the work. Separate tracks exist for non-technical staff, analysts and engineers, so nobody sits through the wrong material.",
      },
      {
        q: "Online or in person?",
        a: "Both. Cohorts run live online, on site in Gurugram and the NCR, or as a blended programme with recorded modules plus live office hours.",
      },
      {
        q: "Can we see your teaching before committing?",
        a: "Yes. Our GenAI training playlist is public on YouTube, so you can judge the style before you book anything.",
      },
    ],

    ctaTitleA: "Train the team",
    ctaTitleB: "on the work they already have.",
    ctaBody:
      "Tell us what your team does all day. We will come back with a cohort outline and a cost.",
    footnote: "Cohorts run year-round - Public GenAI curriculum on YouTube",
  },

  // --- 02 -------------------------------------------------------------------
  {
    slug: "ai-consulting",
    index: "02",
    accent: SERVICE_ACCENTS.consulting,
    instrument: "graph",
    isNew: true,
    label: "ADVISE / DECIDE",
    cardTitle: "AI consulting",
    cardBody:
      "Work out which AI ideas are worth money, then build the first one properly. Strategy that ends in a shipped thing.",
    cardBullets: ["Use-case discovery", "LLM & agent builds", "AI governance"],
    cardLink: "Explore AI consulting",

    metaTitle: "AI Consulting",
    kicker: "PILLAR 02 - CONSULTING",
    titleA: "Strategy that ends in",
    titleB: "something shipped.",
    standfirst:
      "A ranked list of AI opportunities, honest about cost and risk, followed by a working first build.",
    description:
      "The expensive mistake in AI is not picking the wrong model, it is picking the wrong problem. We start with your processes and economics, score the candidate use cases on value against effort, and say plainly which ones to leave alone. Then we build the strongest one - an assistant, an agent, a classifier, a forecast - with the governance a regulated business needs.",
    heroCta: "Book a discovery call",

    engagement: "Fixed-fee sprint, then optional retainer",
    startingShape: "A two to four week discovery sprint with a costed roadmap",

    offeringsTitleA: "From opportunity map",
    offeringsTitleB: "to production system.",
    offeringsBody:
      "Advisory that carries through to delivery, because a roadmap nobody can build is just an invoice.",
    deliverables: [
      "AI readiness and data maturity assessment",
      "Use-case discovery and value-versus-effort scoring",
      "Costed AI roadmap with build-or-buy calls",
      "LLM, RAG and agent prototypes",
      "Model evaluation and guardrail design",
      "AI governance, policy and risk frameworks",
      "Vendor and platform selection",
      "Business, IT and pricing strategy consulting",
    ],

    playbookLabel: "THE DISCOVERY SPRINT",
    playbookTitleA: "Decide with ",
    playbookTitleEm: "evidence",
    playbookTitleB: "before you spend.",
    playbookBody:
      "Four weeks is usually enough to know what is worth building and what is a distraction.",
    steps: [
      {
        tag: "01 / MAP",
        title: "Follow the decisions",
        body: "Interview the people doing the work, trace where time and money leak, and inventory the data you actually hold.",
      },
      {
        tag: "02 / SCORE",
        title: "Rank by value, not novelty",
        body: "Each candidate gets an expected benefit, an effort estimate, a risk note and a verdict. Some get a clear do-not-build.",
      },
      {
        tag: "03 / PROVE",
        title: "Build the top one",
        body: "A working prototype against real data, with an evaluation harness so improvement is measurable rather than felt.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Leadership teams under pressure to have an AI answer, and businesses whose pilots keep stalling before production.",
    goals: [
      "A clear, costed AI roadmap",
      "One system live and measured",
      "Governance that satisfies audit",
      "No budget lost to dead-end pilots",
    ],
    metrics: [
      { value: "", label: "Use cases assessed", pending: true },
      { value: "", label: "Time saved in first deployment", pending: true },
    ],
    faqs: [
      {
        q: "Will you tell us not to use AI?",
        a: "Regularly. Plenty of problems are better solved with a fixed rule, a cleaner process or a basic dashboard, and saying so is part of the job.",
      },
      {
        q: "Who owns the models and code?",
        a: "You do. Everything we build is handed over with documentation, and we would rather your team ran it than kept paying us to.",
      },
      {
        q: "How do you handle sensitive data?",
        a: "Governance is scoped in the first week: what data may be used, where it may travel, what gets logged, and who signs off. Finance and healthcare work demands it.",
      },
    ],

    ctaTitleA: "Find out what is",
    ctaTitleB: "actually worth building.",
    ctaBody:
      "A discovery sprint gives you a ranked roadmap you can act on, with or without us.",
    footnote: "Fixed-fee sprints - Roadmap yours to keep",
  },

  // --- 03 -------------------------------------------------------------------
  {
    slug: "data-science-engineering",
    index: "03",
    accent: SERVICE_ACCENTS.data,
    instrument: "pipeline",
    label: "MODEL / ENGINEER",
    cardTitle: "Data science & engineering",
    cardBody:
      "The core practice: architecture, pipelines, models and dashboards that hold up in production and in an audit.",
    cardBullets: ["Architecture & pipelines", "Predictive modelling", "Dashboards & governance"],
    cardLink: "Explore data science",

    metaTitle: "Data Science & Engineering",
    kicker: "PILLAR 03 - DATA",
    titleA: "Pipelines, models and",
    titleB: "numbers you can defend.",
    standfirst:
      "Ten years of delivery across finance, healthcare, insurance and retail analytics.",
    description:
      "This is the practice the firm was built on. Data architecture and design, batch and streaming pipelines, cloud storage and access, predictive and actuarial models, deployment, and the dashboards leadership actually reads. Delivered with governance and quality management attached, because a number nobody trusts is worse than no number at all.",
    heroCta: "Scope a data project",

    engagement: "Project, with optional run-and-maintain",
    startingShape: "An architecture and data-quality review",

    offeringsTitleA: "The full path from",
    offeringsTitleB: "raw tables to decisions.",
    offeringsBody:
      "Design, build, deploy and monitor - handled by the same people, so nothing gets lost between stages.",
    deliverables: [
      "Data design, architecture and modelling",
      "Batch and streaming data engineering",
      "Cloud storage, access and cost management",
      "Machine learning and predictive modelling",
      "Actuarial and risk pricing models",
      "Customer segmentation and market-mix modelling",
      "Model deployment and MLOps",
      "Analytical dashboards, tracking and reporting",
      "Data governance and quality management",
    ],

    playbookLabel: "THE DELIVERY PATH",
    playbookTitleA: "Trust the ",
    playbookTitleEm: "foundation",
    playbookTitleB: "before the model.",
    playbookBody:
      "Most failed data projects fail at the plumbing, not the algorithm.",
    steps: [
      {
        tag: "01 / FOUNDATION",
        title: "Fix the plumbing first",
        body: "Audit sources, resolve definitions, and design the architecture. Agree what a customer, a sale and a month actually mean.",
      },
      {
        tag: "02 / MODEL",
        title: "Build to a baseline",
        body: "Start with the simplest model that could work, then earn every extra layer of complexity against a measured benchmark.",
      },
      {
        tag: "03 / DEPLOY",
        title: "Put it where decisions happen",
        body: "Deployment, monitoring and drift alerts, surfaced in the dashboard or system your team already opens each morning.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Businesses with data they cannot yet rely on, and teams whose reporting breaks every time someone leaves.",
    goals: [
      "One trusted source of numbers",
      "Models running in production, not notebooks",
      "Reporting that survives staff turnover",
      "Audit-ready data lineage",
    ],
    metrics: [
      { value: "", label: "Pipelines in production", pending: true },
      { value: "", label: "Reporting time saved per month", pending: true },
    ],
    faqs: [
      {
        q: "Which cloud do you work on?",
        a: "Mainly AWS, including retail architecture and analytics work, and we are comfortable on Azure and GCP. The cheapest sensible option for your scale wins.",
      },
      {
        q: "Can you take over an existing mess?",
        a: "Yes. Inherited pipelines and undocumented models are a common starting point. We begin with a review and a prioritised remediation plan.",
      },
      {
        q: "Do you share client data or results?",
        a: "No. Client data and outcomes stay confidential, which is why our published case studies describe method rather than naming names.",
      },
    ],

    ctaTitleA: "Make the numbers",
    ctaTitleB: "worth acting on.",
    ctaBody:
      "Send us your current reporting pain. We will tell you whether it is an architecture problem or a model problem.",
    footnote: "Ten years of delivery - Finance, healthcare, insurance, retail",
  },

  // --- 04 -------------------------------------------------------------------
  {
    slug: "web-app-development",
    index: "04",
    accent: SERVICE_ACCENTS.build,
    instrument: "stack",
    label: "DESIGN / BUILD",
    cardTitle: "Web & app development",
    cardBody:
      "Websites, apps and internal tools, designed and built by the team that understands the data behind them.",
    cardBullets: ["Websites & web apps", "Mobile apps", "UX/UI design"],
    cardLink: "Explore development",

    metaTitle: "Web & App Development",
    kicker: "PILLAR 04 - BUILD",
    titleA: "Products built by people",
    titleB: "who know the data underneath.",
    standfirst:
      "Websites, applications and internal tools, instrumented from day one so you can see how they perform.",
    description:
      "Plenty of agencies can ship a website. Fewer can ship one wired properly to your reporting, your CRM and the models that make it useful. We design and build web and mobile products, with the analytics layer treated as a requirement rather than a plugin added at launch.",
    heroCta: "Scope a build",

    engagement: "Project, then AMC",
    startingShape: "A design and scoping phase with a fixed build quote",

    offeringsTitleA: "Designed, built",
    offeringsTitleB: "and measurable.",
    offeringsBody:
      "One team from first wireframe to live product, with maintenance ready to take over afterwards.",
    deliverables: [
      "Marketing websites and landing pages",
      "Web applications and client portals",
      "Mobile app development",
      "Custom software and internal tools",
      "UX/UI and graphic design",
      "Analytics and event instrumentation",
      "CRM, payment and third-party integrations",
      "Accessibility and performance work",
    ],

    playbookLabel: "THE BUILD",
    playbookTitleA: "Ship in ",
    playbookTitleEm: "increments",
    playbookTitleB: "you can see.",
    playbookBody:
      "You review something working every couple of weeks, not a surprise at the end.",
    steps: [
      {
        tag: "01 / DESIGN",
        title: "Agree the shape",
        body: "Flows, wireframes and interface design signed off before code, with the success measures written down.",
      },
      {
        tag: "02 / BUILD",
        title: "Working software, fortnightly",
        body: "Short cycles with a live preview link. Scope changes get costed openly instead of quietly absorbed.",
      },
      {
        tag: "03 / HAND OVER",
        title: "Launch and transfer",
        body: "Documentation, access, training and a maintenance plan. You own the repository and the hosting accounts.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Businesses whose website no longer matches the business, and teams needing an internal tool their spreadsheets have outgrown.",
    goals: [
      "A product that reflects the business today",
      "Clear analytics from launch day",
      "Code and accounts you fully own",
      "A known maintenance cost going forward",
    ],
    metrics: [
      { value: "", label: "Products shipped", pending: true },
      { value: "", label: "Average load time delivered", pending: true },
    ],
    faqs: [
      {
        q: "Do you redesign existing sites?",
        a: "Yes. We audit what performs, keep what works, and rebuild the rest. Wholesale rewrites happen only when they are genuinely cheaper than repair.",
      },
      {
        q: "Who hosts the result?",
        a: "You do, in your own accounts, and we set them up with you. No hostage hosting and no mystery renewals.",
      },
      {
        q: "What happens after launch?",
        a: "Either your team takes it, with training and documentation, or our AMC covers it. Both options are priced before you commit.",
      },
    ],

    ctaTitleA: "Build the thing",
    ctaTitleB: "properly this time.",
    ctaBody:
      "Bring the brief, or just the problem. We will come back with a shape, a timeline and a price.",
    footnote: "You own the code - You own the accounts",
  },

  // --- 05 -------------------------------------------------------------------
  {
    slug: "amc-digital-products",
    index: "05",
    accent: SERVICE_ACCENTS.amc,
    instrument: "orbit",
    isNew: true,
    label: "MAINTAIN / MONITOR",
    cardTitle: "AMC for digital products",
    cardBody:
      "An annual maintenance contract for the websites, apps, dashboards and models you depend on. Known cost, known response time.",
    cardBullets: ["Uptime & monitoring", "Security patching", "Model & report upkeep"],
    cardLink: "Explore AMC",

    metaTitle: "AMC for Digital Products",
    kicker: "PILLAR 05 - MAINTENANCE",
    titleA: "Someone responsible",
    titleB: "when it breaks at 9am.",
    standfirst:
      "Annual maintenance for digital products, with a defined response time and a predictable fee.",
    description:
      "Digital products decay. Dependencies go stale, certificates expire, models drift, and the person who built the dashboard leaves. An AMC puts a named team behind your website, app, pipelines and reports: monitored, patched, backed up and improved a little every month, for a fee you can budget a year ahead.",
    heroCta: "Get an AMC quote",

    engagement: "Tiered annual retainer",
    startingShape: "A free health check, then a tier recommendation",

    offeringsTitleA: "Three tiers,",
    offeringsTitleB: "no surprise invoices.",
    offeringsBody:
      "Pick the response time and improvement budget that matches how much the product matters.",
    deliverables: [
      "Uptime, error and performance monitoring",
      "Security patching and dependency updates",
      "Backups and tested recovery",
      "Bug fixes within an agreed response time",
      "A monthly budget of small enhancements",
      "Model drift monitoring and retraining",
      "Dashboard and report upkeep",
      "Quarterly health report and roadmap review",
    ],

    playbookLabel: "HOW AMC WORKS",
    playbookTitleA: "Quiet months are ",
    playbookTitleEm: "the product",
    playbookTitleB: "you are buying.",
    playbookBody:
      "The work you never notice is the reason nothing goes wrong.",
    steps: [
      {
        tag: "01 / HEALTH CHECK",
        title: "Find out what you are sitting on",
        body: "A free audit of versions, vulnerabilities, backups, monitoring gaps and undocumented pieces. You get the report either way.",
      },
      {
        tag: "02 / STABILISE",
        title: "Clear the backlog once",
        body: "A first pass to patch, document and instrument, so the retainer is maintaining a known-good state rather than firefighting.",
      },
      {
        tag: "03 / RUN",
        title: "Monitor, patch, improve",
        body: "Monthly maintenance and a small enhancement budget, with a quarterly report showing exactly what was done.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Anyone depending on a product whose original builder has moved on, and teams without an in-house engineer on call.",
    goals: [
      "No unplanned outages",
      "A budgeted annual cost",
      "A known response time in writing",
      "Products that improve rather than rot",
    ],
    metrics: [
      { value: "", label: "Products under maintenance", pending: true },
      { value: "", label: "Average response time", pending: true },
    ],
    faqs: [
      {
        q: "Will you maintain something you did not build?",
        a: "Yes, after a health check. If the codebase is in bad enough shape that maintenance is not viable, we will say so and quote the repair separately.",
      },
      {
        q: "What is not covered?",
        a: "New features beyond the monthly enhancement budget, and third-party licence or hosting fees. Both are quoted separately so the retainer stays honest.",
      },
      {
        q: "Can AMC cover models and dashboards too?",
        a: "Yes, and it should. Drift monitoring, retraining and report upkeep are part of the higher tiers.",
      },
    ],

    ctaTitleA: "Stop worrying",
    ctaTitleB: "about the thing you depend on.",
    ctaBody:
      "Start with the free health check. You keep the report whether or not you take the contract.",
    footnote: "Free health check - Written response times",
  },

  // --- 06 -------------------------------------------------------------------
  {
    slug: "growth-marketing",
    index: "06",
    accent: SERVICE_ACCENTS.growth,
    instrument: "funnel",
    isNew: true,
    label: "ACQUIRE / COMPOUND",
    cardTitle: "Growth marketing",
    cardBody:
      "Digital marketing run as an experiment log rather than a content calendar. Every spend reports back a number.",
    cardBullets: ["Performance campaigns", "Funnels & attribution", "Lifecycle & retention"],
    cardLink: "Explore growth marketing",

    metaTitle: "Growth Marketing",
    kicker: "PILLAR 06 - GROWTH",
    titleA: "Marketing that reports",
    titleB: "back a number.",
    standfirst:
      "Performance campaigns, funnels and lifecycle work, measured with the same rigour as a model.",
    description:
      "Growth marketing is an analytics discipline wearing a creative coat. We build the measurement first - events, attribution, a real definition of a qualified lead - then run campaigns against it. Benchmarking and market-mix modelling are already part of our consulting work; here they point at your own acquisition spend.",
    heroCta: "Review your funnel",

    engagement: "Monthly retainer, plus media spend",
    startingShape: "A funnel and tracking audit",

    offeringsTitleA: "Acquisition,",
    offeringsTitleB: "measured end to end.",
    offeringsBody:
      "From first impression to repeat purchase, with the attribution to know which part did the work.",
    deliverables: [
      "Funnel and conversion-tracking audit",
      "Paid search and paid social campaigns",
      "Landing pages and conversion-rate optimisation",
      "Lead-generation funnels and CRM wiring",
      "Email, SMS and lifecycle automation",
      "Market-mix modelling and benchmarking",
      "Attribution and marketing dashboards",
      "SEO and content strategy",
    ],

    playbookLabel: "THE GROWTH LOOP",
    playbookTitleA: "Measure, then ",
    playbookTitleEm: "spend",
    playbookTitleB: " - never the reverse.",
    playbookBody:
      "Campaigns before measurement is how budget disappears without a lesson.",
    steps: [
      {
        tag: "01 / INSTRUMENT",
        title: "Fix the measurement",
        body: "Events, conversion definitions and attribution, agreed and tested. Without this every later number is a guess.",
      },
      {
        tag: "02 / TEST",
        title: "Small bets, fast reads",
        body: "A handful of audience and message tests at modest budget, each with a decision rule written before launch.",
      },
      {
        tag: "03 / SCALE",
        title: "Fund the winners",
        body: "Move budget to what proved out, cut what did not, and keep a documented log of what was learned.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Businesses spending on ads without knowing which spend works, and teams whose lead volume is fine but quality is not.",
    goals: [
      "A reliable cost per qualified lead",
      "Attribution you actually believe",
      "Budget moving toward what works",
      "A documented experiment log",
    ],
    metrics: [
      { value: "", label: "Reduction in cost per lead", pending: true },
      { value: "", label: "Experiments run per quarter", pending: true },
    ],
    faqs: [
      {
        q: "Is media spend included in the fee?",
        a: "No. The retainer covers our work; ad budget is paid directly by you to the platforms, so you can see every rupee and own the ad accounts.",
      },
      {
        q: "How soon are results visible?",
        a: "Tracking fixes show up within weeks. Reliable campaign conclusions need a full buying cycle, which in B2B and high-value services often means a quarter.",
      },
      {
        q: "Will you say if marketing is not the problem?",
        a: "Yes. Sometimes the leads are fine and the follow-up is broken. We would rather fix that than sell you more traffic.",
      },
    ],

    ctaTitleA: "Find out which",
    ctaTitleB: "half of the spend works.",
    ctaBody:
      "A funnel audit shows where attention is lost and what your real cost per qualified lead is.",
    footnote: "You own the ad accounts - Spend stays yours",
  },

  // --- 07 -------------------------------------------------------------------
  {
    slug: "accounting-bookkeeping",
    index: "07",
    accent: SERVICE_ACCENTS.finance,
    instrument: "ledger",
    isNew: true,
    label: "COUNT / FORECAST",
    cardTitle: "Accounting & bookkeeping",
    cardBody:
      "The finance back office, run on data. Clean books, live MIS dashboards and a forecast you can plan against.",
    cardBullets: ["Bookkeeping & compliance", "Live MIS dashboards", "Virtual CFO"],
    cardLink: "Explore finance services",

    metaTitle: "Accounting & Bookkeeping",
    kicker: "PILLAR 07 - FINANCE",
    titleA: "A finance back office",
    titleB: "that reports in real time.",
    standfirst:
      "Bookkeeping and compliance handled, then turned into dashboards and forecasts you can actually run the business on.",
    description:
      "Most bookkeeping ends at a correct ledger and a monthly PDF. Led by a founder with thirty years in retail and corporate banking, ours continues into the part that changes decisions: live MIS dashboards, automated reconciliation, cash-flow forecasting and unit economics. Same data discipline as the rest of the firm, pointed at your own books.",
    heroCta: "Talk to us about your books",

    engagement: "Monthly retainer",
    startingShape: "A books and compliance review, then a monthly scope",

    offeringsTitleA: "Clean books,",
    offeringsTitleB: "then a clear view.",
    offeringsBody:
      "The compliance floor handled reliably, with the analytical layer most providers never reach.",
    deliverables: [
      "Day-to-day bookkeeping and ledger maintenance",
      "Bank and payment reconciliation, largely automated",
      "GST, TDS and statutory compliance support",
      "Payroll processing and records",
      "Accounts payable and receivable tracking",
      "Monthly MIS dashboards and management reporting",
      "Cash-flow forecasting and scenario planning",
      "Virtual CFO advisory and unit-economics review",
    ],

    playbookLabel: "THE MONTHLY RHYTHM",
    playbookTitleA: "Books that answer ",
    playbookTitleEm: "questions",
    playbookTitleB: "instead of just closing.",
    playbookBody:
      "A close that produces a decision, not just a filing.",
    steps: [
      {
        tag: "01 / CLEAN UP",
        title: "Get to a trustworthy baseline",
        body: "Review the current books, clear backlogs, fix the chart of accounts, and agree what each number means.",
      },
      {
        tag: "02 / AUTOMATE",
        title: "Remove the manual work",
        body: "Connect bank feeds, automate reconciliation and recurring entries, so the close takes days rather than weeks.",
      },
      {
        tag: "03 / ADVISE",
        title: "Turn the close into a decision",
        body: "A monthly MIS pack and a short review call: what moved, what it costs to serve a customer, and what the cash runway looks like.",
      },
    ],

    audienceTitle: "Who this is for",
    audienceBody:
      "Founders whose books are correct but silent, and growing businesses that need CFO-grade thinking without a CFO salary.",
    goals: [
      "A faster, calmer monthly close",
      "Compliance deadlines never missed",
      "Live visibility of cash and margin",
      "Decisions made on current numbers",
    ],
    metrics: [
      { value: "", label: "Days to close the month", pending: true },
      { value: "", label: "Manual entries automated away", pending: true },
    ],
    faqs: [
      {
        q: "Why is an AI firm doing bookkeeping?",
        a: "Because the two are the same skill applied twice. Our founder spent thirty years in retail and corporate banking, and the automation and reporting that make books useful are exactly our data practice.",
      },
      {
        q: "Do you replace our auditor or CA?",
        a: "No. We keep the books clean, compliant and reportable so your CA or auditor has less to query. We work alongside them.",
      },
      {
        q: "Which software do you work in?",
        a: "Your existing stack wherever possible, including Tally, Zoho Books and QuickBooks. We add the dashboard layer on top rather than forcing a migration.",
      },
    ],

    ctaTitleA: "Make the books",
    ctaTitleB: "tell you something.",
    ctaBody:
      "Start with a review of where your books and compliance stand today, and what a monthly rhythm would cost.",
    footnote: "Led by 30+ years of banking experience - Works with your existing software",
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);

/** Accents in pillar order, for the home grid and the 3D instruments. */
export const HOME_PALETTE = SERVICES.map((s) => s.accent);
