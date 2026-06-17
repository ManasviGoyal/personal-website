// Category planets orbiting the center. Each planet is a portfolio section.

export type WorldId =
  | "education"
  | "experience"
  | "research"
  | "projects"
  | "skills"
  | "travel"
  | "uranus"
  | "neptune";

export type WorldSub = {
  id: string;
  title: string;
  detail: string;
};

export type WorldMeta = {
  id: WorldId;
  index: number;
  title: string;
  subtitle: string;
  orbitRadius: number;
  /** orbital period in Earth days (for "current-ish" positions) */
  orbitPeriodDays?: number;
  /** mean longitude (deg) at J2000 epoch (rough) */
  meanLongitudeDeg?: number;
  /** 0..0.6, 0 = circular. Used for the hub trajectory. */
  orbitEccentricity?: number;
  /** radians. Tilt of the orbital plane. */
  orbitInclination?: number;
  /** radians. Rotation of the orbital plane around Y. */
  orbitNode?: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  accent: string;
  summary: string;
  highlights: string[];
  tech: string[];
  subs?: WorldSub[];
  hasTimeline?: boolean;
  hidden?: boolean;
  discoverRadius?: number;
  /** If false: no docking/click interaction in the hub. */
  interactive?: boolean;
  /** If false: do not show the floating heading label in the hub. */
  label?: boolean;
};

export const worlds: WorldMeta[] = [
  {
    id: "experience",
    index: 0,
    title: "Work Experience",
    subtitle: "Internships & roles — use the time machine",
    orbitRadius: 36.0,
    orbitPeriodDays: 4332.59,
    meanLongitudeDeg: 34.40438,
    orbitEccentricity: 0.0489,
    orbitInclination: 0.0229,
    orbitNode: 0.2,
    angle: 0.5,
    speed: 0.035,
    size: 2.6,
    color: "#ff5a2c",
    accent: "#ffb347",
    hasTimeline: true,
    summary:
      "From AWS vector search to CERN GPU kernels to my current Harvard thesis — travel through each role year by year.",
    highlights: [
      "AWS OpenSearch FP16 quantization (2025)",
      "CERN Awkward Array GPU port (2023–24)",
      "Princeton IRIS-HEP origins (2022)",
      "Harvard thesis on equivariant ML potentials (2026)",
    ],
    tech: ["C++", "CUDA", "AWS", "JAX", "Open Source"],
    subs: [
      { id: "aws", title: "AWS", detail: "2025 — OpenSearch kNN" },
      { id: "cern", title: "CERN", detail: "2023–24 — GPU + parsing" },
      { id: "princeton", title: "Princeton", detail: "2022 — LayoutBuilder" },
      { id: "harvard", title: "Harvard Thesis", detail: "2026 — NequIP kernels" },
    ],
  },
  {
    id: "education",
    index: 1,
    title: "Education",
    subtitle: "Degrees & coursework",
    orbitRadius: 18.0,
    orbitPeriodDays: 224.701,
    meanLongitudeDeg: 181.97973,
    orbitEccentricity: 0.0068,
    orbitInclination: 0.0591,
    orbitNode: 1.2,
    angle: 1.8,
    speed: 0.028,
    size: 1.5,
    color: "#ffa42c",
    accent: "#ffd27a",
    summary:
      "M.S. in Computational Science & Engineering at Harvard and B.Tech (Rank 1) from Delhi Technological University.",
    highlights: [
      "Harvard M.S. CSE — GPA 3.9/4.0 (2024–2026)",
      "Coursework: HPC, Distributed Systems, LLMs, MLOps",
      "DTU B.Tech — GPA 9.65/10, Rank 1 (2019–2023)",
      "Foundations: algorithms, OS, theory of computation",
    ],
    tech: ["HPC", "Distributed Systems", "Numerical Methods", "LLMs"],
    subs: [
      { id: "harvard-ms", title: "Harvard M.S.", detail: "Computational Science & Engineering" },
      { id: "dtu", title: "DTU B.Tech", detail: "Production & Industrial Engineering, Rank 1" },
    ],
  },
  {
    id: "research",
    index: 2,
    title: "Research",
    subtitle: "Labs, papers & talks",
    orbitRadius: 44.0,
    orbitPeriodDays: 10759.22,
    meanLongitudeDeg: 49.94432,
    orbitEccentricity: 0.0565,
    orbitInclination: 0.0435,
    orbitNode: 2.35,
    angle: 3.2,
    speed: 0.022,
    size: 2.3,
    color: "#ffd24a",
    accent: "#9be7c4",
    summary:
      "Research across ML for science, LLM alignment, and medical NLP — from ICML to CERN to Auckland.",
    highlights: [
      "ICML 2025 — bias representation in transformer layers",
      "GPU acceleration of Awkward Array (PyHEP, CERN)",
      "Medical NLP on 150K+ eICU patient records (Auckland)",
      "Master's thesis on equivariant molecular ML",
    ],
    tech: ["PyTorch", "JAX", "CUDA", "LLMs", "Scientific Computing"],
    subs: [
      { id: "thesis", title: "Master's Thesis", detail: "Materials Intelligence Lab" },
      { id: "d2ak", title: "D2AK Lab", detail: "LLM bias & alignment" },
      { id: "auckland", title: "Strong AI Lab", detail: "Medical NLP" },
      { id: "cern-res", title: "CERN", detail: "GPU + data pipelines" },
    ],
  },
  {
    id: "projects",
    index: 3,
    title: "Projects",
    subtitle: "Built outside of coursework",
    orbitRadius: 27.0,
    orbitPeriodDays: 686.98,
    meanLongitudeDeg: 355.45332,
    orbitEccentricity: 0.0934,
    orbitInclination: 0.0324,
    orbitNode: 3.75,
    angle: 4.6,
    speed: 0.018,
    size: 1.25,
    color: "#5ec8ff",
    accent: "#7fe0ff",
    summary:
      "Side projects exploring education technology and multi-agent AI systems.",
    highlights: [
      "UpcurvEd — STEM explainers via animations, podcasts, and quizzes",
      "Distributed Multi-Agent LLMs — fault-tolerant ethical consensus",
    ],
    tech: ["React", "LLMs", "Agents", "Flutter", "Python"],
    subs: [
      { id: "upcurved", title: "UpcurvEd", detail: "STEM learning app" },
      { id: "agents", title: "Multi-Agent LLMs", detail: "Ethical consensus system" },
    ],
  },
  {
    id: "skills",
    index: 4,
    title: "Technical Skills",
    subtitle: "Languages, tools & systems",
    orbitRadius: 22.0,
    orbitPeriodDays: 365.256,
    meanLongitudeDeg: 100.46435,
    orbitEccentricity: 0.0167,
    orbitInclination: 0.0,
    orbitNode: 5.05,
    angle: 5.8,
    speed: 0.014,
    size: 1.55,
    color: "#bfe9ff",
    accent: "#e8f6ff",
    summary:
      "A toolkit spanning low-level GPU kernels, distributed systems, ML frameworks, and cloud infrastructure.",
    highlights: [
      "Languages: C++, Python, Scala, JavaScript, SQL",
      "Systems: CUDA, MPI, OpenMP, AWS, Docker, Linux",
      "ML: PyTorch, JAX, Kokkos, NumPy, Scikit-learn",
      "Focus: scientific computing, ML infrastructure, open source",
    ],
    tech: ["C++", "CUDA", "Python", "PyTorch", "AWS", "Distributed Systems"],
    subs: [
      { id: "lang", title: "Languages", detail: "C++, Python, Scala, SQL…" },
      { id: "systems", title: "Systems", detail: "CUDA, MPI, AWS, Docker" },
      { id: "ml", title: "ML & Data", detail: "PyTorch, JAX, NumPy" },
    ],
  },
  {
    id: "travel",
    index: 5,
    title: "Travel Log",
    subtitle: "A hidden asteroid — discovered off the main orbit",
    orbitRadius: 14.0,
    orbitPeriodDays: 87.969,
    meanLongitudeDeg: 252.25084,
    orbitEccentricity: 0.2056,
    orbitInclination: 0.1222,
    orbitNode: 4.25,
    angle: 2.1,
    speed: 0.01,
    size: 1.05,
    color: "#c8b6ff",
    accent: "#36e0ff",
    hidden: true,
    discoverRadius: 10,
    summary:
      "A private travel log: countries visited, continents explored, and the seven wonders checklist.",
    highlights: ["Seven wonders checklist", "Countries counter", "Continents progress"],
    tech: ["Logbook", "Maps", "Wonders"],
  },
  {
    id: "uranus",
    index: 6,
    title: "Leadership",
    subtitle: "Teams, initiative, and driving outcomes",
    orbitRadius: 52.0,
    orbitPeriodDays: 30688.5,
    meanLongitudeDeg: 313.23218,
    orbitEccentricity: 0.0472,
    orbitInclination: 0.0134,
    orbitNode: 0.9,
    angle: 0.9,
    speed: 0.007,
    size: 1.8,
    color: "#8ad7ff",
    accent: "#bfe9ff",
    interactive: true,
    label: true,
    summary:
      "Highlights of leading teams and shipping outcomes — mentorship, ownership, and high-agency execution.",
    highlights: [
      "Led cross-functional execution from concept → shipped deliverable",
      "Mentored peers and unblocked teammates under tight timelines",
      "Owned end-to-end project scopes and technical decisions",
    ],
    tech: ["Leadership", "Ownership", "Mentorship", "Execution"],
  },
  {
    id: "neptune",
    index: 7,
    title: "Achievements",
    subtitle: "Awards, rankings, and milestones",
    orbitRadius: 58.0,
    orbitPeriodDays: 60182,
    meanLongitudeDeg: 304.88003,
    orbitEccentricity: 0.0086,
    orbitInclination: 0.0309,
    orbitNode: 1.6,
    angle: 2.4,
    speed: 0.006,
    size: 1.75,
    color: "#4f7dff",
    accent: "#7fe0ff",
    interactive: true,
    label: true,
    summary:
      "A quick snapshot of standout milestones — rankings, awards, and major wins.",
    highlights: [
      "Rank 1 (B.Tech) — DTU, GPA 9.65/10",
      "Harvard M.S. CSE — GPA 3.9/4.0",
      "ICML 2025 publication / talk",
    ],
    tech: ["Awards", "Rankings", "Publications"],
  },
];

export const getWorld = (id: WorldId) => worlds.find((w) => w.id === id)!;
