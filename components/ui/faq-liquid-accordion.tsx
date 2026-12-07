"use client";

import * as React from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Search, X } from "lucide-react";

// Accordion "liquid" bertema hijau web lama (#1ED760).
// Gaya ada di app/globals.css (class .fq-*): class biasa supaya tidak kalah oleh
// utilitas/elemen Bootstrap yang ber-!important (p-5, border, mark, h3, ul, ...).

export interface FaqEntry {
  title: string;
  /** Teks kecil di kanan, mis. tahun. */
  meta?: string;
  desc?: string;
  /** Tandai entri yang masih berjalan (badge hijau penuh). */
  current?: boolean;
}

export interface FaqMeter {
  label: string;
  /** 0–100 */
  value: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer?: string;
  icon?: React.ReactNode;
  entries?: FaqEntry[];
  meters?: FaqMeter[];
}

export interface FaqLiquidAccordionProps {
  items: FaqItem[];
  title?: string;
  subtitle?: string;
  /** Id item yang terbuka saat awal. */
  defaultOpenId?: string;
  /** Tampilkan kolom pencarian (default: true). */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Kata benda untuk penghitung, mis. "bagian". */
  noun?: string;
  className?: string;
}

const GREEN = "#1ED760";
const TEAL = "#14b8a6";
const GRADIENT = `linear-gradient(120deg, ${GREEN}, ${TEAL})`;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Seluruh teks yang bisa dicari dari satu item
const haystack = (it: FaqItem) =>
  [
    it.question,
    it.answer ?? "",
    ...(it.entries ?? []).flatMap((e) => [e.title, e.meta ?? "", e.desc ?? ""]),
    ...(it.meters ?? []).map((m) => m.label),
  ].join(" ");

/** Membungkus kata yang cocok dengan penanda yang "dicat" dari kiri ke kanan. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  const reduce = useReducedMotion();
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map(esc).join("|")})`, "ig");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? (
          <motion.mark
            key={i}
            className="fq-mark"
            initial={{ backgroundSize: reduce ? "100% 100%" : "0% 100%" }}
            animate={{ backgroundSize: "100% 100%" }}
            transition={{ duration: 0.45, delay: 0.05 * (i / 2) }}
            style={{
              backgroundImage: `linear-gradient(90deg, color-mix(in oklab, ${GREEN} 45%, transparent), color-mix(in oklab, ${TEAL} 35%, transparent))`,
            }}
          >
            {part}
          </motion.mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

/** Kata-kata muncul satu per satu dari blur. */
function Words({ text, terms }: { text: string; terms: string[] }) {
  const reduce = useReducedMotion();
  if (reduce) return <Marked text={text} terms={terms} />;
  return (
    <>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={i}
          className="fq-word"
          initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.35, delay: 0.18 + i * 0.012 }}
        >
          <Marked text={w} terms={terms} />
          &nbsp;
        </motion.span>
      ))}
    </>
  );
}

export function FaqLiquidAccordion({
  items,
  title = "Pertanyaan",
  subtitle,
  defaultOpenId,
  searchable = true,
  searchPlaceholder = "Cari…",
  noun = "bagian",
  className = "",
}: FaqLiquidAccordionProps) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState<string | null>(defaultOpenId ?? null);
  const [q, setQ] = React.useState("");
  const terms = q.trim().split(/\s+/).filter((t) => t.length > 0);
  const shown = terms.length
    ? items.filter((it) => terms.every((t) => new RegExp(esc(t), "i").test(haystack(it))))
    : items;
  const heads = React.useRef<Record<string, HTMLButtonElement | null>>({});

  // Cahaya lembut yang mengikuti kursor + gumpalan warna yang bergeser (parallax)
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const px = useMotionValue(-300);
  const py = useMotionValue(-300);
  const ax = useSpring(useTransform(mx, [0, 1], [30, -30]), { stiffness: 60, damping: 20 });
  const ay = useSpring(useTransform(my, [0, 1], [30, -30]), { stiffness: 60, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(260px circle at ${px}px ${py}px, color-mix(in oklab, ${GREEN} 13%, transparent), transparent 70%)`;

  // Navigasi keyboard antar judul: panah atas/bawah, Home, End
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const ids = shown.map((s) => s.id);
    const to =
      e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    heads.current[ids[(to + ids.length) % ids.length]]?.focus();
  };

  return (
    <div className={`fq-wrap ${className}`}>
      <motion.div
        aria-hidden
        className="fq-aura"
        style={{ background: `conic-gradient(from 120deg, ${GREEN}, ${TEAL}, #7cf2a8, ${GREEN})` }}
        animate={reduce ? { opacity: 0.14 } : { opacity: [0.1, 0.26, 0.1], rotate: [0, 6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <section
        aria-label={title}
        className="fq-panel"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - b.left) / b.width);
          my.set((e.clientY - b.top) / b.height);
          px.set(e.clientX - b.left);
          py.set(e.clientY - b.top);
        }}
      >
        <div aria-hidden className="fq-fx">
          <motion.div className="fq-blob fq-blob-a" style={{ x: ax, y: ay }} />
          <motion.div className="fq-blob fq-blob-b" style={{ x: ay, y: ax }} />
          {!reduce && <motion.div className="fq-glow" style={{ background: glow }} />}
        </div>

        <header className="fq-head">
          <h2 className="fq-title">{title}</h2>
          {subtitle && <p className="fq-sub">{subtitle}</p>}
        </header>

        {searchable && (
          <>
            <div className="fq-search">
              <label htmlFor={`${uid}-s`} className="sr-only">
                Cari di {title}
              </label>
              <Search className="fq-search-icon" size={16} aria-hidden />
              <input
                id={`${uid}-s`}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={searchPlaceholder}
                autoComplete="off"
                className="fq-input"
              />
              <AnimatePresence>
                {q && (
                  <motion.button
                    type="button"
                    onClick={() => setQ("")}
                    aria-label="Hapus pencarian"
                    className="fq-clear"
                    initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                  >
                    <X size={16} aria-hidden />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
            <p aria-live="polite" className="fq-count">
              {terms.length ? (
                shown.length ? (
                  <>
                    <strong>{shown.length}</strong> dari {items.length} {noun} cocok
                  </>
                ) : (
                  "Belum ada yang cocok"
                )
              ) : (
                `${items.length} ${noun}`
              )}
            </p>
          </>
        )}

        <LayoutGroup>
          <motion.ul layout className="fq-list">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((it, i) => {
                const isOpen = open === it.id;
                return (
                  <motion.li
                    key={it.id}
                    layout="position"
                    className={`fq-item${isOpen ? " is-open" : ""}`}
                    initial={{ opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
                    transition={{ type: "spring", stiffness: 380, damping: 30, delay: reduce ? 0 : Math.min(i, 6) * 0.03 }}
                  >
                    {isOpen && (
                      <motion.span
                        layoutId={`${uid}-bar`}
                        className="fq-bar"
                        style={{ background: GRADIENT }}
                        transition={{ type: "spring", stiffness: 300, damping: 24 }}
                      />
                    )}
                    <h3 className="fq-h">
                      <button
                        ref={(el) => {
                          heads.current[it.id] = el;
                        }}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${uid}-${it.id}`}
                        id={`${uid}-h-${it.id}`}
                        onClick={() => setOpen(isOpen ? null : it.id)}
                        onKeyDown={(e) => onKey(e, i)}
                        className="fq-trigger"
                      >
                        <span className="fq-q">
                          {it.icon && (
                            <span className="fq-icon" aria-hidden>
                              {it.icon}
                            </span>
                          )}
                          <span>
                            <Marked text={it.question} terms={terms} />
                          </span>
                          {it.entries && <span className="fq-tag">{it.entries.length}</span>}
                        </span>
                        <motion.span
                          aria-hidden
                          className="fq-plus"
                          style={{ background: GRADIENT }}
                          animate={{ rotate: isOpen ? 135 : 0, scale: isOpen ? 1.12 : 1 }}
                          transition={{ type: "spring", stiffness: 400, damping: 16 }}
                        >
                          <span className="fq-plus-h" />
                          <span className="fq-plus-v" />
                        </motion.span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="p"
                          id={`${uid}-${it.id}`}
                          role="region"
                          aria-labelledby={`${uid}-h-${it.id}`}
                          className="fq-region"
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0, transition: { duration: 0.22 } }}
                          transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 260, damping: 26 }}
                        >
                          {!reduce && (
                            <motion.div
                              aria-hidden
                              className="fq-liquid"
                              initial={{ clipPath: "circle(0px at 32px 0px)" }}
                              animate={{ clipPath: "circle(900px at 32px 0px)" }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                            />
                          )}
                          <div className="fq-content">
                            {it.answer && (
                              <p className="fq-answer">
                                <Words text={it.answer} terms={terms} />
                              </p>
                            )}

                            {it.entries && (
                              <ul className="fq-entries">
                                {it.entries.map((en, j) => (
                                  <motion.li
                                    key={j}
                                    className={`fq-entry${en.current ? " is-now" : ""}`}
                                    initial={reduce ? false : { opacity: 0, y: 8, filter: "blur(6px)" }}
                                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    transition={{ duration: 0.35, delay: 0.12 + j * 0.05 }}
                                  >
                                    <span className="fq-entry-title">
                                      <Marked text={en.title} terms={terms} />
                                    </span>
                                    {en.meta && (
                                      <span className="fq-entry-meta">
                                        <Marked text={en.meta} terms={terms} />
                                      </span>
                                    )}
                                    {en.desc && (
                                      <span className="fq-entry-desc">
                                        <Marked text={en.desc} terms={terms} />
                                      </span>
                                    )}
                                  </motion.li>
                                ))}
                              </ul>
                            )}

                            {it.meters && (
                              <div className="fq-meters">
                                {it.meters.map((m, j) => (
                                  <div key={j}>
                                    <div className="fq-meter-top">
                                      <span>
                                        <Marked text={m.label} terms={terms} />
                                      </span>
                                      <b>{m.value}%</b>
                                    </div>
                                    <div
                                      className="fq-track"
                                      role="meter"
                                      aria-label={m.label}
                                      aria-valuenow={m.value}
                                      aria-valuemin={0}
                                      aria-valuemax={100}
                                    >
                                      <motion.div
                                        className="fq-fill"
                                        style={{ background: GRADIENT }}
                                        initial={{ width: reduce ? `${m.value}%` : "0%" }}
                                        animate={{ width: `${m.value}%` }}
                                        transition={{ duration: 0.9, delay: 0.2 + j * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>

        <AnimatePresence>
          {terms.length > 0 && shown.length === 0 && (
            <motion.div
              className="fq-empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              Tidak ada yang menyebut “{q}”. Coba kata yang lebih pendek, atau{" "}
              <button type="button" onClick={() => setQ("")}>
                hapus pencarian
              </button>
              .
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
