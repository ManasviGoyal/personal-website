// Single typed source of truth for all portfolio content, derived from resume.tex.

export const profile = {
  name: "Manasvi Goyal",
  roles: ["Software Engineer", "Researcher", "Open Source Developer"],
  mission: "Building systems that accelerate scientific and AI discovery",
  tagline:
    "Software engineer and researcher working on high-performance computing, ML infrastructure, and open-source tools for science.",
  bio: "I build high-performance systems at the intersection of AI, scientific computing, and distributed infrastructure. From porting particle-physics kernels to GPUs at CERN, to FP16 vector search at AWS, to O(3)-equivariant ML potentials at Harvard, my work turns raw computation into accelerated discovery.",
  location: "Cambridge, MA",
  phone: "617-401-6900",
  email: "manasvigoyal@g.harvard.edu",
  links: {
    email: "mailto:manasvigoyal@g.harvard.edu",
    linkedin: "https://linkedin.com/in/manasvi-goyal-2809/",
    github: "https://github.com/ManasviGoyal",
    resume: "/resume.pdf",
  },
} as const;

export type Education = {
  school: string;
  degree: string;
  detail: string;
  location: string;
  period: string;
  coursework: string;
};

export const education: Education[] = [
  {
    school: "Harvard University",
    degree: "M.S. Computational Science and Engineering",
    detail: "GPA 3.9 / 4.0",
    location: "Cambridge, MA",
    period: "Sep 2024 - May 2026",
    coursework:
      "High Performance Computing, Distributed Systems, Advanced Topics in Data Science, MLOps, Mathematical Modeling, Systems Development, Numerical Methods, Large Language Models, AI Agents",
  },
  {
    school: "Delhi Technological University",
    degree: "B.Tech Production and Industrial Engineering",
    detail: "GPA 9.65 / 10.00, Rank 1",
    location: "Delhi, India",
    period: "Aug 2019 - May 2023",
    coursework:
      "Data Structures, Algorithms, Operating Systems, Theory of Computation, Object Oriented Programming",
  },
];

export type Experience = {
  org: string;
  role: string;
  location: string;
  period: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    org: "Amazon Web Services (AWS)",
    role: "Software Engineer Intern",
    location: "Palo Alto, CA",
    period: "May 2025 - Aug 2025",
    points: [
      "Implemented FP16 quantization support for OpenSearch kNN vectors, optimizing exact and approximate search.",
      "Delivered 50% reduction in memory footprint while maintaining baseline FP32 latency on benchmarking datasets.",
    ],
  },
  {
    org: "CERN",
    role: "Research Software Engineer",
    location: "Geneva, Switzerland",
    period: "Feb 2023 - Jul 2024",
    points: [
      "Extended Awkward Array to GPUs by porting 84 CPU kernels into CUDA, achieving 30x+ faster computations.",
      "Enhanced the testing framework and added 12K+ generated Python tests for both CPU and GPU backends.",
      "Built a backend for the Kaitai Struct Compiler to generate C++ libraries parsing custom dark-matter data formats.",
      "Created the awkward_kaitai library to convert raw binary data into Awkward Arrays for scientific data analysis.",
    ],
  },
  {
    org: "Princeton University",
    role: "IRIS-HEP Summer Fellow",
    location: "Princeton, NJ",
    period: "May 2022 - Aug 2022",
    points: [
      "Developed 4 portable C++ libraries (awkward::LayoutBuilder) to generate and optimize data buffers, simplify Awkward Array integration, and enable seamless cross-platform use with Python in particle-physics applications.",
      "Presented at the Advanced Computing and Analysis Techniques for Physics Research Workshop 2022 in Italy.",
    ],
  },
];

export type Research = {
  lab: string;
  period: string;
  points: string[];
};

export const research: Research[] = [
  {
    lab: "Materials Intelligence Research Lab, Harvard University (Master's Thesis)",
    period: "Sep 2025 - Present",
    points: [
      "Enabled performance optimization for machine-learned interatomic potentials to accelerate molecular simulations.",
      "Developed O(3)-equivariant kernels for NequIP using JAX and Kokkos for symmetry-aware GPU acceleration.",
      "Achieved 10x faster inference and 16x faster training vs. NVIDIA cuEquivariance by designing JIT-optimized GPU tensor-product kernels for large-scale molecular simulation models.",
    ],
  },
  {
    lab: "Data to Actionable Knowledge Lab, Harvard University",
    period: "Aug 2024 - Jun 2025",
    points: [
      "Investigated how social biases are represented across transformer layers and training stages in LLMs.",
      "Demonstrated the need for reliable AI alignment due to side effects of modifying LLM behavior (ICML 2025).",
    ],
  },
  {
    lab: "Strong AI Lab, The University of Auckland",
    period: "Dec 2022 - Feb 2023",
    points: [
      "Examined medical text data of nervous and mental disorders of 150K+ patients from the eICU database.",
      "Compared ML and NLP techniques for binary classification of medical text to predict ICD-9 codes.",
    ],
  },
];

export type Project = {
  name: string;
  description: string;
};

export const projects: Project[] = [
  {
    name: "UpcurvEd",
    description:
      "An app that generates animations, podcasts, and quizzes to explain complex STEM concepts.",
  },
  {
    name: "Distributed Multi-Agent LLMs",
    description:
      "A fault-tolerant agent system for consensus in ethical decision-making.",
  },
];

export type Leadership = {
  role: string;
  description: string;
};

export const leadership: Leadership[] = [
  {
    role: "Teaching Fellow, Harvard",
    description:
      "Led sections for AM10 (100+ students), graded assignments, and supported students.",
  },
  {
    role: "President, GGI Impact Lab",
    description:
      "Led pro-bono consulting projects providing fundraising and growth strategies.",
  },
  {
    role: "Eboard Member, Harvard Science Policy Group",
    description: "Organized and led a graduate trip to Washington D.C.",
  },
];

export const skills = {
  languages: [
    "C++",
    "C",
    "Python",
    "Scala",
    "SQL",
    "Java",
    "JavaScript",
    "HTML/CSS",
    "LaTeX",
    "MATLAB",
    "Dart/Flutter",
  ],
  tools: [
    "Git",
    "Unix/Linux",
    "CUDA",
    "CMake",
    "Pybind11",
    "AWS/GCP",
    "Docker",
    "Vite",
    "React",
    "REST APIs",
    "Vertex AI",
  ],
  libraries: [
    "NumPy",
    "PyTorch",
    "Scikit-learn",
    "SciPy",
    "Pandas",
    "Matplotlib",
    "NLTK",
    "Triton",
    "Kokkos",
    "OpenMP",
    "MPI",
    "SIMD",
  ],
  focus: [
    "Software Development",
    "Scientific Computing",
    "Machine Learning",
    "Generative AI",
    "Open Source",
  ],
} as const;

// Spacecraft modules (= skills, themed)
export type SpacecraftModule = {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  items: string[];
  blurb: string;
};

export const spacecraftModules: SpacecraftModule[] = [
  {
    id: "propulsion",
    name: "Propulsion System",
    subtitle: "Raw performance core",
    color: "#ff5a2c",
    items: ["C++", "CUDA", "Scala"],
    blurb: "Low-level engines that push computation to the metal.",
  },
  {
    id: "navigation",
    name: "Navigation System",
    subtitle: "Scale & coordination",
    color: "#36e0ff",
    items: ["Distributed Systems", "MPI", "OpenMP"],
    blurb: "Charting parallel and distributed execution across nodes.",
  },
  {
    id: "ai-core",
    name: "AI Core",
    subtitle: "Intelligence reactor",
    color: "#9d6bff",
    items: ["PyTorch", "LLMs", "JAX"],
    blurb: "The reactor powering learning, inference, and reasoning.",
  },
  {
    id: "infrastructure",
    name: "Infrastructure Module",
    subtitle: "Mission support",
    color: "#ffb347",
    items: ["AWS", "Docker", "Linux", "Cloud"],
    blurb: "Life-support systems keeping every mission online.",
  },
];

// Publications / talks as constellation stars. magnitude => brightness/size
export type Publication = {
  id: string;
  title: string;
  venue: string;
  year: string;
  magnitude: number; // 1 (brightest) .. 3
  abstract: string;
  link?: string;
};

export const publications: Publication[] = [
  {
    id: "icml-2025",
    title: "Side Effects of Editing Social Bias in Large Language Models",
    venue: "ICML 2025",
    year: "2025",
    magnitude: 1,
    abstract:
      "Investigated how social biases are represented across transformer layers and training stages in LLMs, demonstrating the need for reliable AI alignment due to side effects of modifying model behavior.",
  },
  {
    id: "awkward-kaitai",
    title: "awkward_kaitai: Raw Binary to Awkward Arrays",
    venue: "Open Source / CERN",
    year: "2024",
    magnitude: 2,
    abstract:
      "A library and Kaitai Struct Compiler backend generating C++ to parse custom dark-matter data formats into Awkward Arrays for scientific analysis.",
    link: "https://github.com/ManasviGoyal",
  },
  {
    id: "awkward-gpu",
    title: "GPU Acceleration of Awkward Array (84 CUDA Kernels)",
    venue: "PyHEP / CERN",
    year: "2024",
    magnitude: 1,
    abstract:
      "Extended Awkward Array to GPUs by porting 84 CPU kernels into CUDA for 30x+ faster ragged-array computations, with 12K+ generated tests across CPU and GPU backends.",
  },
  {
    id: "acat-2022",
    title: "awkward::LayoutBuilder for Particle Physics",
    venue: "ACAT 2022, Italy",
    year: "2022",
    magnitude: 2,
    abstract:
      "Portable C++ libraries to generate and optimize data buffers, simplifying Awkward Array integration with seamless cross-platform Python use in particle-physics applications.",
  },
  {
    id: "equivariant",
    title: "JIT-Optimized O(3)-Equivariant Kernels for NequIP",
    venue: "Master's Thesis",
    year: "2026",
    magnitude: 1,
    abstract:
      "Symmetry-aware GPU tensor-product kernels in JAX + Kokkos achieving 10x faster inference and 16x faster training vs. NVIDIA cuEquivariance for machine-learned interatomic potentials.",
  },
];

export const missionLog = [
  { year: "2026", title: "Current Research", detail: "O(3)-equivariant ML potentials, Harvard Master's Thesis" },
  { year: "2025", title: "AWS", detail: "FP16 vector search for OpenSearch kNN" },
  { year: "2024", title: "Harvard Research", detail: "LLM bias & alignment, teaching, science policy" },
  { year: "2023", title: "CERN", detail: "GPU acceleration of Awkward Array, Kaitai Struct" },
  { year: "2022", title: "Princeton", detail: "IRIS-HEP, awkward::LayoutBuilder" },
] as const;
