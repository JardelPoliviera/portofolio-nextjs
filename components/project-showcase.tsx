"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";
import { DEFAULT_PROJECTS, type ProjectItem } from "@/lib/portfolio";

// Warna panggung carousel mengikuti tema situs (lihat --grad-bg di globals.css)
const STAGE_BG = { dark: "#101211", light: "#eef1ef" } as const;

// Data proyek dikelola dari /admin (lihat lib/portfolio.ts); ini data bawaannya
export const PROJECTS = DEFAULT_PROJECTS;
export type { ProjectItem };

// Palet hijau senada dengan situs, bergantian per kartu
const PALETTES: { mesh: string[]; accent: string; glow: string }[] = [
  { mesh: ["#0d3b24", "#08200f", "#05140a"], accent: "#1ed760", glow: "#1ed760" },
  { mesh: ["#063a38", "#04201f", "#031312"], accent: "#5ef2c2", glow: "#18c8a0" },
  { mesh: ["#2d3d08", "#172005", "#0c1203"], accent: "#c8f55a", glow: "#9be22b" },
  { mesh: ["#0a3346", "#061c27", "#041219"], accent: "#8ff0ff", glow: "#2bb8d8" },
];

const toCards = (projects: ProjectItem[]): WarpCard[] => projects.map((p, i) => ({
  title: p.title,
  value: "",
  category: p.category,
  footer: p.description,
  image: p.image,
  href: p.href,
  ...PALETTES[i % PALETTES.length],
}));

function useSiteTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const read = () => {
      const t = document.documentElement.getAttribute("data-theme") || localStorage.getItem("theme") || "dark";
      setTheme(t === "light" ? "light" : "dark");
    };
    read();
    window.addEventListener("themechange", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("themechange", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return theme;
}

export function openProject(href: string, push: (url: string) => void) {
  if (/^https?:\/\//.test(href)) window.open(href, "_blank", "noopener,noreferrer");
  else push(href);
}

export default function ProjectShowcase({ projects = DEFAULT_PROJECTS }: { projects?: ProjectItem[] }) {
  const router = useRouter();
  const cards = useMemo(() => toCards(projects), [projects]);
  const theme = useSiteTheme();
  const [font, setFont] = useState<string | undefined>(undefined);

  useEffect(() => {
    setFont(getComputedStyle(document.body).fontFamily);
  }, []);

  const bg = STAGE_BG[theme];

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[var(--border-glass)] shadow-2xl h-[420px] md:h-[clamp(440px,46vw,560px)]"
      style={{ background: bg }}
    >
      {font ? (
        // Di HP panggung dibuat lebih lebar dari layar supaya kartu depan tetap besar & terbaca
        <div className="absolute inset-y-0 left-1/2 w-[190%] -translate-x-1/2 md:w-full">
          <WarpCarousel
            cards={cards}
            background={bg}
            font={font}
            interval={5}
            step={1}
            ariaLabel="Carousel proyek. Tekan Enter untuk membuka proyek di depan, panah kiri/kanan untuk berpindah."
            onCardClick={(_, card) => card.href && openProject(card.href, router.push)}
            style={{ minHeight: 0, aspectRatio: "auto" }}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-[70%] aspect-[4/5] rounded-xl bg-[var(--bg-glass-hover)] animate-pulse" />
        </div>
      )}
    </div>
  );
}
