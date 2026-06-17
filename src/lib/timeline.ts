// Chronological journey for the Work Experience planet's time machine.
// Ordered most-recent first (index 0 = present). Each arrow press moves one
// stop, so years with multiple roles get their own month+year stops.

export type TimelineStop = {
  id: string;
  dateLabel: string; // big display, e.g. "May 2025"
  period: string; // full range, e.g. "May 2025 - Aug 2025"
  present?: boolean;
  org: string;
  role: string;
  location: string;
  summary: string;
  highlights: string[];
  tech: string[];
  palette: [string, string]; // colors for the 3D world at this stop
};

export const TIMELINE_STOPS: TimelineStop[] = [
  {
    id: "harvard-thesis",
    dateLabel: "Sep 2025",
    period: "Sep 2025 - Present",
    present: true,
    org: "Harvard University",
    role: "Master's Thesis — Materials Intelligence Lab",
    location: "Cambridge, MA",
    summary:
      "Optimizing O(3)-equivariant kernels for machine-learned interatomic potentials using JAX and Kokkos.",
    highlights: [
      "10× faster inference and 16× faster training vs. NVIDIA cuEquivariance",
      "JIT-optimized GPU tensor-product kernels for NequIP",
      "Accelerating large-scale molecular simulation models",
    ],
    tech: ["JAX", "Kokkos", "CUDA", "NequIP", "Molecular ML"],
    palette: ["#3a1d7a", "#9d6bff"],
  },
  {
    id: "aws",
    dateLabel: "May 2025",
    period: "May 2025 - Aug 2025",
    org: "Amazon Web Services (AWS)",
    role: "Software Engineer Intern",
    location: "Palo Alto, CA",
    summary:
      "Built FP16 quantization for OpenSearch kNN vectors — 50% memory reduction at FP32 latency.",
    highlights: [
      "FP16 support for exact and approximate vector search",
      "50% memory footprint reduction on benchmark datasets",
      "Maintained baseline FP32 search latency",
    ],
    tech: ["OpenSearch", "Lucene", "FP16", "SIMD", "Vector Search"],
    palette: ["#0a1c44", "#36e0ff"],
  },
  {
    id: "d2ak",
    dateLabel: "Aug 2024",
    period: "Aug 2024 - Jun 2025",
    org: "Harvard University — Data to Actionable Knowledge Lab",
    role: "Graduate Researcher",
    location: "Cambridge, MA",
    summary:
      "Investigated how social biases are represented across transformer layers and training stages in LLMs.",
    highlights: [
      "Bias representation across transformer layers (ICML 2025)",
      "Showed the need for reliable AI alignment",
      "Teaching Fellow for AM10 (100+ students)",
    ],
    tech: ["PyTorch", "LLMs", "Interpretability", "Alignment"],
    palette: ["#2a1040", "#ff4ddb"],
  },
  {
    id: "cern",
    dateLabel: "Feb 2023",
    period: "Feb 2023 - Jul 2024",
    org: "CERN",
    role: "Research Software Engineer",
    location: "Geneva, Switzerland",
    summary:
      "Ported 84 Awkward Array CPU kernels to CUDA and built binary parsing pipelines for dark-matter data.",
    highlights: [
      "30×+ faster GPU computations for ragged arrays",
      "12K+ generated tests across CPU and GPU backends",
      "Kaitai Struct backend + awkward_kaitai library",
    ],
    tech: ["CUDA", "C++", "Kaitai Struct", "Awkward Array", "PyHEP"],
    palette: ["#062b3a", "#36e0ff"],
  },
  {
    id: "auckland",
    dateLabel: "Dec 2022",
    period: "Dec 2022 - Feb 2023",
    org: "The University of Auckland — Strong AI Lab",
    role: "Research Intern",
    location: "Auckland, NZ (remote)",
    summary:
      "Medical NLP on 150K+ eICU patients — comparing ML/NLP methods to predict ICD-9 codes.",
    highlights: [
      "Analyzed nervous & mental disorder records for 150K+ patients",
      "Binary classification of medical text for ICD-9 codes",
      "Benchmarked ML vs. NLP approaches",
    ],
    tech: ["NLP", "Scikit-learn", "Healthcare ML", "Python"],
    palette: ["#0d2a1a", "#4ade80"],
  },
  {
    id: "princeton",
    dateLabel: "May 2022",
    period: "May 2022 - Aug 2022",
    org: "Princeton University (IRIS-HEP)",
    role: "Summer Fellow",
    location: "Princeton, NJ",
    summary:
      "Created portable C++ libraries (awkward::LayoutBuilder) for particle-physics data buffers.",
    highlights: [
      "4 portable C++ libraries for Awkward Array integration",
      "Presented at ACAT 2022 in Italy",
      "Cross-platform Python + C++ particle physics tooling",
    ],
    tech: ["C++", "Pybind11", "Data Structures", "Particle Physics"],
    palette: ["#5a3a0d", "#ffb347"],
  },
];

export const DEFAULT_INDEX = 0;
export const STOP_COUNT = TIMELINE_STOPS.length;

export function getStop(index: number): TimelineStop {
  const i = Math.min(Math.max(index, 0), TIMELINE_STOPS.length - 1);
  return TIMELINE_STOPS[i];
}

// Past = older role = higher index. Future = newer = lower index.
export function travelPast(index: number): number {
  return Math.min(index + 1, TIMELINE_STOPS.length - 1);
}

export function travelFuture(index: number): number {
  return Math.max(index - 1, 0);
}
