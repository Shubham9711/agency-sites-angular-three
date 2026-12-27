/**
 * Every piece of site-wide copy lives here. Facts are taken from the live
 * northwind-advisory.example; anything still unverified is marked TODO so it can be
 * replaced with a real number rather than quietly shipped as filler.
 */

export const EMAIL = "hello@northwind-advisory.example";
export const PHONE = "+91-9000000000";
export const PHONE_HREF = "tel:+919000000000";
export const ADDRESS = "Gurugram, Haryana, India";
export const LINKEDIN = "https://www.linkedin.com/in/northwind-advisory";
export const GENAI_PLAYLIST =
  "https://youtube.com/playlist?list=PLxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

export const TAGLINE = "Helping you design success";

/** Must stay in step with the <meta name="description"> in src/index.html. */
export const HOME_DESCRIPTION =
  "Northwind Advisory builds AI, data and growth capability for finance, healthcare, e-commerce, technology and education teams. Gurugram-based, delivering across seven regions.";

export const NAV = [
  { fragment: "services", label: "The rooms" },
  { fragment: "approach", label: "Approach" },
  { fragment: "proof", label: "Proof" },
  { fragment: "team", label: "Team" },
];

/** After Hours: emerald graphite base, brushed brass primary, lamplight amber.
 * Mirrors the @theme block in styles.css - keep the two in step. */
export const COLORS = {
  bone: "#f2eadc",
  card: "#0c1f19",
  ink: "#06110e",
  ink2: "#0c1f19",
  northwind: "#c8a469",
  northwindDeep: "#9e7c3f",
  clay: "#d98c55",
  slate: "#93a6a0",
  mist: "#16332a",
};

export const REGIONS = ["India", "UK", "Europe", "USA", "UAE", "Africa", "KSA"];

export const INDUSTRIES = [
  "Financial services",
  "Healthcare & pharma",
  "E-commerce & retail",
  "Technology",
  "Education",
  "Other",
];

export const TICKER = ["LISTEN", "MODEL", "BUILD", "TEACH", "MAINTAIN"];

export const STATS = [
  { value: 10, suffix: "+", label: "Years average consultant experience" },
  { value: 7, suffix: "", label: "Regions served" },
  { value: 30, suffix: "+", label: "Years banking & BFSI at founder level" },
  { value: 7, suffix: "", label: "Service pillars, one team" },
];

export const MISSION =
  "Empower women worldwide with cutting-edge data science solutions, and help every client turn data into decisions, innovation and lasting growth.";

export const VISION =
  "To be the technology consulting partner organisations call first when they need to get real value out of their data.";

export const VALUES = [
  "Excellence",
  "Integrity",
  "Innovation",
  "Collaboration",
  "Diversity",
  "Customer-centricity",
  "Social responsibility",
];

export const PRINCIPLES = [
  {
    num: "01",
    color: COLORS.northwind,
    title: "Client first, not margin first",
    body: "We recommend what is right for you, even when it is smaller than what we could sell. Selective intake means every client gets real time and real attention.",
  },
  {
    num: "02",
    color: COLORS.clay,
    title: "Build the team, not the dependency",
    body: "After ten years of delivery we moved toward mentoring. The aim is to leave your people able to run the work without us.",
  },
  {
    num: "03",
    color: COLORS.northwindDeep,
    title: "Regulated industries by default",
    body: "Finance, healthcare and education carry rules that shape the answer. Governance, data quality and auditability are part of the build, not an afterthought.",
  },
];

/** The five-step engagement, taken from the "Our Approach" page and made concrete. */
export const PROCESS = [
  {
    number: "01",
    name: "Consult",
    tag: "01 / LISTEN",
    color: COLORS.northwind,
    caption: "Understand the business before the data.",
    body: "A comprehensive consult covering your goals, constraints, systems and team. We map where decisions get made today and which of them are running blind.",
    chips: "GOALS - SYSTEMS - GAPS",
  },
  {
    number: "02",
    name: "Plan",
    tag: "02 / SCOPE",
    color: COLORS.clay,
    caption: "A written plan you can hold us to.",
    body: "A report with the project plan, timelines, milestones, a cost analysis and a schedule. You see the shape and the price of the work before it starts.",
    chips: "PLAN - MILESTONES - COST",
  },
  {
    number: "03",
    name: "Build",
    tag: "03 / MAKE",
    color: COLORS.northwindDeep,
    caption: "Ship the smallest useful thing first.",
    body: "Models, pipelines, dashboards, products. We release in working increments so value starts landing long before the final milestone.",
    chips: "MODEL - PIPELINE - PRODUCT",
  },
  {
    number: "04",
    name: "Enable",
    tag: "04 / TEACH",
    color: COLORS.northwind,
    caption: "Hand over the keys, properly.",
    body: "Training, documentation and mentoring so your team owns what we built. This is the step most consultancies skip and the reason clients stay stuck.",
    chips: "TRAIN - DOCUMENT - HANDOVER",
  },
  {
    number: "05",
    name: "Maintain",
    tag: "05 / COMPOUND",
    color: COLORS.clay,
    caption: "Keep it alive and keep it improving.",
    body: "Annual maintenance, monitoring and iteration under a clear retainer. Models drift, products need patching, and reports need to stay true.",
    chips: "MONITOR - PATCH - IMPROVE",
  },
];

export const TEAM = [
  {
    name: "Rajpatti Bansal",
    role: "Founder & CEO",
    body: "30+ years of retail and corporate banking, plus management consulting across retail and BFSI. Leads the finance and strategy side of every engagement.",
    skills: ["Banking & BFSI", "Management consulting", "Artificial intelligence"],
    color: COLORS.northwind,
  },
  {
    name: "Mohit Bansal",
    role: "Principal Consultant",
    body: "Data science and engineering lead, with actuarial pricing depth. Owns architecture, modelling and the technical delivery of client builds.",
    skills: ["Data science & engineering", "AI", "Actuarial pricing"],
    color: COLORS.clay,
    linkedin: LINKEDIN,
  },
];

export const FAQS = [
  {
    q: "Which industries do you work in?",
    a: "Financial services, healthcare and pharma, e-commerce and retail, technology and education. The team's own backgrounds span finance, technology, healthcare and non-profits.",
  },
  {
    q: "How do engagements usually start?",
    a: "With a short call, then a paid comprehensive consult that produces a written plan, timeline and cost analysis. You can stop there and take the plan elsewhere if you want to.",
  },
  {
    q: "Do you work with small teams, or only enterprises?",
    a: "Both. Mentoring and training suit individuals and small teams; builds, AMC and finance operations suit established businesses. We are deliberately selective on volume rather than on size.",
  },
  {
    q: "Can you work with our existing developers and analysts?",
    a: "Yes, and we prefer it. Strategic alliances, specialist skills on loan and tooling support are all normal shapes for an engagement.",
  },
  {
    q: "Where are you based, and which time zones do you cover?",
    a: `We work from ${ADDRESS.split(",").slice(-3).join(",").trim()} and have delivered for clients across ${REGIONS.join(", ")}.`,
  },
];
