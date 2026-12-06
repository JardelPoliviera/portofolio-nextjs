"use client";

// Kartu bergaya "course design cards" (21st.dev), disesuaikan untuk laprak dengan efek liquid glass:
// - kaca bening yang ikut tema terang/gelap (gaya .lg-card di globals.css)
// - warna mata kuliah jadi "cahaya" di balik kaca, bukan blok warna penuh
// - class .card diganti karena bentrok dengan Bootstrap; ikon pakai lucide-react
import React, { useState } from "react";
import Link from "next/link";
import { Check, Code2, FileText, Image as ImageIcon, Link2, Pencil, Table2, ArrowUpRight } from "lucide-react";

export type CardColor = "green" | "blue" | "orange" | "red";

// Warna aksen per mata kuliah (rgb dipakai untuk tint kaca)
const COLORS: Record<CardColor, { rgb: string; solid: string }> = {
  green: { rgb: "30 215 96", solid: "#1ed760" },
  blue: { rgb: "63 162 255", solid: "#3fa2ff" },
  orange: { rgb: "255 183 65", solid: "#ffb741" },
  red: { rgb: "255 107 94", solid: "#ff6b5e" },
};

export interface ContentStats {
  text: number;
  code: number;
  image: number;
  table: number;
}

export interface CardData {
  id: string | number;
  color: CardColor;
  date: string;
  title: string;
  description: string;
  /** Jumlah blok per jenis, ditampilkan sebagai bar komposisi + chip di footer. */
  stats?: ContentStats;
  href: string;
  editHref?: string;
  actionText?: string;
}

const SEGMENTS: { key: keyof ContentStats; label: string; opacity: number; Icon: typeof FileText }[] = [
  { key: "text", label: "teks", opacity: 1, Icon: FileText },
  { key: "code", label: "kode", opacity: 0.65, Icon: Code2 },
  { key: "image", label: "gambar", opacity: 0.4, Icon: ImageIcon },
  { key: "table", label: "tabel", opacity: 0.22, Icon: Table2 },
];

export function CourseCard({ data }: { data: CardData }) {
  const { color, date, title, description, stats, href, editHref, actionText = "Buka Laprak" } = data;
  const c = COLORS[color];
  const total = stats ? stats.text + stats.code + stats.image + stats.table : 0;
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  return (
    <article className="lg-card group" style={{ "--lg-tint": c.rgb } as React.CSSProperties}>
      {/* Cahaya warna di balik kaca */}
      <span className="lg-orb" aria-hidden="true" />

      <div className="lg-body">
        <div className="flex items-center justify-between gap-3">
          <span className="lg-date">
            <span className="lg-dot" /> {date}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {editHref && (
              <Link href={editHref} title="Edit laprak ini" aria-label={`Edit ${title}`} className="lg-icon-btn">
                <Pencil size={14} strokeWidth={2.4} />
              </Link>
            )}
            <button
              type="button"
              onClick={copyLink}
              title={copied ? "Link tersalin!" : "Salin link laprak"}
              aria-label={`Salin link ${title}`}
              className="lg-icon-btn"
            >
              {copied ? <Check size={15} strokeWidth={2.6} /> : <Link2 size={15} strokeWidth={2.4} />}
            </button>
          </div>
        </div>

        <Link href={href} className="lg-title-link">
          <h3 className="lg-title">{title}</h3>
          <p className="lg-course">{description}</p>
        </Link>

        {stats && total > 0 && (
          <div className="lg-progress">
            <div className="lg-progress-label">
              <span>Isi laprak</span>
              <span className="lg-strong">{total} blok</span>
            </div>
            <div className="lg-track">
              {SEGMENTS.map((s) =>
                stats[s.key] > 0 ? (
                  <span
                    key={s.key}
                    title={`${stats[s.key]} ${s.label}`}
                    style={{ width: `${(stats[s.key] / total) * 100}%`, opacity: s.opacity }}
                  />
                ) : null,
              )}
            </div>
          </div>
        )}
      </div>

      <div className="lg-footer">
        <ul className="lg-chips">
          {stats &&
            SEGMENTS.filter((s) => stats[s.key] > 0).map(({ key, label, Icon }) => (
              <li key={key} title={`${stats[key]} ${label}`}>
                <Icon size={12} strokeWidth={2.4} /> {stats[key]}
              </li>
            ))}
        </ul>
        <Link href={href} className="lg-action" style={{ background: c.solid }}>
          {actionText} <ArrowUpRight size={14} strokeWidth={2.6} />
        </Link>
      </div>
    </article>
  );
}

export default CourseCard;
