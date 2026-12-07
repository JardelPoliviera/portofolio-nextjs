"use client";

import React from "react";

// Data deskripsi tools editing
const editingTools = [
  {
    name: "After Effects",
    role: "Motion Graphics & VFX",
    text: "Software andalan untuk menciptakan efek visual kompleks, animasi tipografi, dan motion graphics berkualitas profesional.",
    img: "https://ui-avatars.com/api/?name=Ae&background=00005a&color=33ccff&bold=true&font-size=0.4",
  },
  {
    name: "CapCut",
    role: "Video Editor",
    text: "Aplikasi editing video yang sangat cepat dan praktis. Sangat andal untuk memproduksi konten media sosial yang dinamis.",
    img: "https://ui-avatars.com/api/?name=Cc&background=000000&color=ffffff&bold=true&font-size=0.4",
  },
  {
    name: "Figma",
    role: "UI/UX Design",
    text: "Platform desain antarmuka berbasis cloud yang esensial untuk membuat prototipe dan wireframe website dengan kolaborasi mulus.",
    img: "https://ui-avatars.com/api/?name=Fg&background=f24e1e&color=ffffff&bold=true&font-size=0.4",
  },
  {
    name: "Alight Motion",
    role: "Mobile Animation",
    text: "Platform terbaik untuk membuat animasi keyframe dan motion graphics tingkat lanjut langsung dari perangkat seluler.",
    img: "https://ui-avatars.com/api/?name=Am&background=000000&color=00ff00&bold=true&font-size=0.4",
  },
  {
    name: "Premiere Pro",
    role: "Video Editor",
    text: "Standar industri untuk pengeditan video berbasis timeline. Menawarkan kontrol penuh untuk post-produksi profesional.",
    img: "https://ui-avatars.com/api/?name=Pr&background=00005a&color=e88aff&bold=true&font-size=0.4",
  },
  {
    name: "Lightroom",
    role: "Photo Grading",
    text: "Alat manajemen dan pengeditan foto yang sangat luar biasa untuk melakukan color grading dan menyesuaikan pencahayaan gambar.",
    img: "https://ui-avatars.com/api/?name=Lr&background=00005a&color=5bc0de&bold=true&font-size=0.4",
  }
];

type CardSize = "default" | "compact" | "mini";

// Komponen Card
const ReviewCard = ({
  img,
  name,
  role,
  text,
  size = "default",
}: {
  img: string;
  name: string;
  role: string;
  text: string;
  size?: CardSize;
}) => {
  // Catatan: spasi pakai nilai arbitrer (p-[..], gap-[..]) karena p-5/gap-4 milik Bootstrap ber-!important
  const box = {
    default: "gap-4 p-6 w-[280px] h-[280px] shadow-xl",
    compact: "gap-[0.75rem] p-[1.25rem] w-[252px] shadow-lg",
    // mini tanpa blur latar: kolom panjang berisi banyak kartu blur berat digambar browser (bisa tidak tampil)
    mini: "gap-[0.6rem] p-[0.9rem] w-full shadow-md backdrop-blur-none!",
  }[size];
  return (
    // Menggunakan variabel CSS agar teks dan background beradaptasi pada Mode Terang/Gelap
    <div
      className={`relative flex flex-col justify-center rounded-3xl shrink-0 border border-[var(--border-glass)] bg-[var(--bg-glass)] backdrop-blur-md overflow-hidden ${box}`}
    >
      <div className={`flex flex-row items-center ${size === "default" ? "gap-4" : size === "compact" ? "gap-[0.85rem]" : "gap-[0.6rem]"}`}>
        {/* Menggunakan rounded-xl (kotak bersudut tumpul) agar lebih cocok untuk logo software */}
        <img
          className={`rounded-xl border border-[var(--border-glass)] object-cover shadow-sm shrink-0 ${size === "mini" ? "w-9 h-9" : "w-12 h-12"}`}
          alt={name}
          src={img}
        />
        <div className="flex min-w-0 flex-col">
          <span className={`font-bold leading-tight text-[var(--text-primary)] ${size === "mini" ? "text-[0.8rem]" : "text-sm"}`}>{name}</span>
          <span className={`font-medium leading-tight text-[#1ED760] ${size === "mini" ? "text-[0.66rem]" : "text-xs"}`}>{role}</span>
        </div>
      </div>
      <p
        className={`text-[var(--text-secondary)] leading-relaxed ${
          size === "default" ? "text-sm" : size === "compact" ? "text-[0.8rem] mb-0!" : "text-[0.72rem] mb-0!"
        }`}
      >
        {text}
      </p>
    </div>
  );
};

const FADE = "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)";

// Satu kolom kartu yang bergulir tanpa henti (loop tak terbatas). Isi digandakan dan digeser -50%:
// saat salinan pertama habis, salinan kedua sudah tepat di posisinya, jadi tidak pernah kosong/"melompat".
// Tiap kartu diberi jarak bawah (bukan gap) supaya kedua salinan tepat sama tinggi.
function ScrollColumn({
  items,
  size,
  reverse = false,
  duration = 30,
}: {
  items: typeof editingTools;
  size: CardSize;
  reverse?: boolean;
  duration?: number;
}) {
  const space = size === "default" ? "pb-6" : size === "compact" ? "pb-4" : "pb-[0.75rem]";
  return (
    <div
      className="animate-marquee-vertical flex flex-col items-center"
      style={{ animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}
    >
      {[...items, ...items].map((tool, i) => (
        <div key={i} className={`flex w-full justify-center ${space}`}>
          <ReviewCard {...tool} size={size} />
        </div>
      ))}
    </div>
  );
}

// compact: kartu lebih kecil & tanpa tinggi tetap, dipakai di dalam kartu profil About
// columns={2}: dua kolom kartu kecil yang bergulir berlawanan arah
// className: ganti tinggi wadah (default h-[600px])
export function VerticalMarquee({
  className = "h-[600px]",
  compact = false,
  columns = 1,
}: {
  className?: string;
  compact?: boolean;
  columns?: 1 | 2;
}) {
  // Kolom kedua mulai dari tool ke-4 supaya dua kolom tidak menampilkan kartu yang sama berdampingan
  const shifted = [...editingTools.slice(3), ...editingTools.slice(0, 3)];

  return (
    <div className={`relative flex w-full flex-row items-center justify-center overflow-hidden [perspective:1000px] ${className}`}>
      {columns === 2 ? (
        <div
          className="grid h-full w-full grid-cols-2 gap-[0.75rem] px-[0.85rem]"
          style={{ maskImage: FADE, WebkitMaskImage: FADE, transform: "rotateZ(-3deg) scale(1.04)" }}
        >
          <div className="overflow-hidden">
            <ScrollColumn items={editingTools} size="mini" duration={34} />
          </div>
          <div className="overflow-hidden">
            <ScrollColumn items={shifted} size="mini" duration={34} reverse />
          </div>
        </div>
      ) : (
        <div
          className="flex h-full w-full justify-center"
          style={{
            maskImage: FADE,
            WebkitMaskImage: FADE,
            transform: compact ? "rotateZ(-3deg)" : "rotateZ(-5deg) scale(1.1)",
          }}
        >
          <div className="py-4">
            <ScrollColumn items={editingTools} size={compact ? "compact" : "default"} />
          </div>
        </div>
      )}

      <style>{`
        @keyframes marquee-vertical {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .animate-marquee-vertical {
          animation: marquee-vertical 30s linear infinite;
        }

        /* Sengaja tidak berhenti saat di-hover/disentuh: kartu terus bergulir */
      `}</style>
    </div>
  );
}
