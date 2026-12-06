"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";

// Warna panggung carousel mengikuti tema situs (lihat --grad-bg di globals.css)
const STAGE_BG = { dark: "#101211", light: "#eef1ef" } as const;

export interface ProjectItem {
  title: string;
  category: string;
  description: string;
  image: string;
  href: string;
}

// Data proyek — gambar diambil dari folder public/images
export const PROJECTS: ProjectItem[] = [
  {
    title: "Chroma",
    category: "UI/UX · Web App",
    description: "Desain antarmuka aplikasi web di Figma",
    image: "/images/proyek/chroma.webp",
    href: "https://steel-thank-36339945.figma.site",
  },
  {
    title: "Kasir",
    category: "UI/UX · Point of Sales",
    description: "Desain aplikasi kasir untuk toko",
    image: "/images/proyek/kasir.webp",
    href: "https://chief-pulp-90892905.figma.site",
  },
  {
    title: "RangerPRINT",
    category: "UI/UX · Platform Bisnis",
    description: "Desain platform layanan percetakan",
    image: "/images/proyek/rangerprint.webp",
    href: "https://barn-kneel-77891323.figma.site",
  },
  {
    title: "Create Pixel Art",
    category: "UI/UX · Desain Web",
    description: "Desain web untuk membuat pixel art",
    image: "/images/proyek/create-pixel-art.webp",
    href: "https://eject-blend-03291930.figma.site/",
  },
  {
    title: "Progressive Web",
    category: "Web Dev · HTML/CSS",
    description: "Proyek desain web responsif",
    image: "/images/proyek/progressive-web.webp",
    href: "https://jardelpoliviera.github.io/Project-DesainWeb-Jardel/about.html",
  },
];

// Palet hijau senada dengan situs, bergantian per kartu
const PALETTES: { mesh: string[]; accent: string; glow: string }[] = [
  { mesh: ["#0d3b24", "#08200f", "#05140a"], accent: "#1ed760", glow: "#1ed760" },
  { mesh: ["#063a38", "#04201f", "#031312"], accent: "#5ef2c2", glow: "#18c8a0" },
  { mesh: ["#2d3d08", "#172005", "#0c1203"], accent: "#c8f55a", glow: "#9be22b" },
  { mesh: ["#0a3346", "#061c27", "#041219"], accent: "#8ff0ff", glow: "#2bb8d8" },
];

const CARDS: WarpCard[] = PROJECTS.map((p, i) => ({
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

export default function ProjectShowcase() {
  const router = useRouter();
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
            cards={CARDS}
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
