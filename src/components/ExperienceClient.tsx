"use client";

import dynamic from "next/dynamic";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-[#020408]" aria-hidden />
  ),
});

export default function ExperienceClient() {
  return <Experience />;
}
