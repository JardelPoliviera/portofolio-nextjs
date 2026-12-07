"use client";

// Hero "X-Ray Lens" (21st.dev), disesuaikan dengan tema situs:
// - pakai framer-motion yang sudah terpasang (API-nya sama dengan "motion/react"), tanpa dependency baru
// - warna mengikuti variabel tema (--text-primary, --bg-glass, ...) + aksen hijau #1ED760
// - gaya ditulis sebagai class .xr-* di globals.css supaya tidak kalah oleh Bootstrap (h1, p, a)
// - animasi lensa berhenti saat hero tidak terlihat di layar, supaya ringan
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ScanSearch } from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SOFT = { stiffness: 240, damping: 30 };
const FOLLOW_SPRING = { stiffness: 160, damping: 22, mass: 0.6 };
const BEATS = { eyebrow: 0, title: 0.08, description: 0.35, actions: 0.45, extras: 0.6 } as const;
// Judul memakai ±78% lebar panel: tetap memanjang, tapi masih ada ruang napas di kiri-kanan
const FIT_WIDTH = 0.78;

// Elemen muncul sesuai ketukannya: naik sedikit lalu menjadi tajam.
const beat = (b: keyof typeof BEATS) => ({
  initial: { opacity: 0, y: 12, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { delay: BEATS[b], duration: 0.6, ease: EASE_OUT },
});

// Jari-jari lensa saat diam, menyesuaikan ukuran judul (84px di layar lebar, lebih kecil di HP)
function lensBase(w: number, h: number) {
  return Math.max(44, Math.min(118, w * 0.16, h * 0.42));
}

// Posisi pointer di atas elemen, dihaluskan dengan spring. Saat tidak digerakkan (atau di layar sentuh),
// lensa berkelana membentuk angka delapan supaya efeknya tetap terlihat; dengan reduced motion ia diam di tengah.
function useWanderingPointer(ref: RefObject<HTMLElement | null>) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const [isSteering, setIsSteering] = useState(false);
  const visible = useRef(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      rawX.set(e.clientX - box.left);
      rawY.set(e.clientY - box.top);
      setIsSteering(true);
    };
    const leave = () => setIsSteering(false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);

    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    io.observe(el);

    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      io.disconnect();
    };
  }, [ref, rawX, rawY]);

  useAnimationFrame((time) => {
    const el = ref.current;
    if (!el || isSteering || !visible.current) return;
    const t = reduce ? 0 : time;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const r = lensBase(w, h);
    // Jaga lensa tetap di dalam kotak judul (penting di layar HP yang sempit)
    rawX.set(w / 2 + Math.max(0, w / 2 - r * 1.1) * Math.sin(t / 1700));
    rawY.set(h / 2 + Math.max(0, h / 2 - r) * 0.5 * Math.sin(t / 850));
  });

  const x = useSpring(rawX, FOLLOW_SPRING);
  const y = useSpring(rawY, FOLLOW_SPRING);

  // Mulai dari tengah judul, supaya lensa tidak "terbang" dari pojok kiri atas saat halaman dibuka
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    x.jump(el.clientWidth / 2);
    y.jump(el.clientHeight / 2);
  }, [ref, x, y]);

  return { x, y, isSteering };
}

// Judul dengan judul kedua di bawahnya. Lensa mengikuti pointer dan memperlihatkan baris tersembunyi
// lewat lingkaran, sementara lingkaran yang sama dilubangi dari baris di atasnya.
function LensHeadline({
  title,
  titleOutline,
  hiddenTitle,
}: {
  title: string;
  titleOutline?: string;
  hiddenTitle: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const { x, y, isSteering } = useWanderingPointer(boxRef);
  const radius = useSpring(84, SPRING_SOFT);
  const diameter = useTransform(radius, (v) => v * 2);
  const [base, setBase] = useState(84);
  const lensMask = useMotionTemplate`radial-gradient(circle ${radius}px at ${x}px ${y}px, black 98%, transparent 100%)`;
  const surfaceMask = useMotionTemplate`radial-gradient(circle ${radius}px at ${x}px ${y}px, transparent 98%, black 100%)`;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBase(lensBase(el.clientWidth, el.clientHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    radius.set(isSteering ? base * 1.48 : base);
  }, [isSteering, radius, base]);

  // Judul dibuat memanjang satu baris memenuhi lebar panel: ukur lebar teks per 1px font,
  // lalu hitung ukuran font yang pas dengan ruang yang tersedia.
  const lineRef = useRef<HTMLSpanElement>(null);
  const hiddenRef = useRef<HTMLSpanElement>(null);
  const [fitSize, setFitSize] = useState<number | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    const wrap = box?.parentElement;
    const line = lineRef.current;
    if (!box || !wrap || !line) return;
    const fit = () => {
      const fs = parseFloat(getComputedStyle(line).fontSize);
      if (!fs) return;
      const textW = Math.max(line.getBoundingClientRect().width, hiddenRef.current?.getBoundingClientRect().width ?? 0);
      const layer = line.parentElement as HTMLElement;
      const padX = parseFloat(getComputedStyle(layer).paddingLeft) * 2;
      const avail = wrap.clientWidth - padX;
      // Di layar sempit (HP) ruangnya sudah kecil, jadi judul boleh hampir penuh
      const fitWidth = wrap.clientWidth < 640 ? 0.95 : FIT_WIDTH;
      const next = Math.min(180, (avail / (textW / fs)) * fitWidth);
      setFitSize((prev) => (prev !== null && Math.abs(prev - next) < 0.5 ? prev : next));
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [title, titleOutline, hiddenTitle]);

  return (
    <div
      ref={boxRef}
      className="xr-lens-box"
      style={fitSize ? ({ "--xr-size": `${fitSize}px` } as CSSProperties) : undefined}
    >
      {/* Piringan hijau lensa: lingkaran utuh sendiri, jadi tidak terpotong tepi kotak judul */}
      <motion.span
        aria-hidden
        style={{ x, y, width: diameter, height: diameter, translateX: "-50%", translateY: "-50%" }}
        className="xr-disc"
      />
      <motion.h1 style={{ maskImage: surfaceMask, WebkitMaskImage: surfaceMask }} className="xr-layer xr-headline">
        {/* Satu span pembungkus supaya teks padat + teks berkerangka mengalir sebagai satu baris */}
        <span ref={lineRef}>
          {title}
          {titleOutline && <span className="xr-outline">{titleOutline}</span>}
        </span>
        <span className="sr-only"> {hiddenTitle}</span>
      </motion.h1>
      <motion.p
        aria-hidden
        style={{ maskImage: lensMask, WebkitMaskImage: lensMask }}
        className="xr-layer xr-headline xr-hidden"
      >
        <span ref={hiddenRef}>{hiddenTitle}</span>
      </motion.p>
      <motion.span
        aria-hidden
        style={{ x, y, width: diameter, height: diameter, translateX: "-50%", translateY: "-50%" }}
        className="xr-ring"
      />
    </div>
  );
}

export interface Cta {
  label: string;
  href: string;
}

export interface XRayLensHeroProps {
  eyebrow?: ReactNode;
  /** Baris yang dibaca semua orang (bagian berwarna padat). */
  title: string;
  /** Lanjutan judul yang ditulis berkerangka dengan warna kebalikan, mis. "viera" pada "Jardel Poli|viera". */
  titleOutline?: string;
  /** Baris yang terlihat lewat lensa. */
  hiddenTitle: string;
  description: string;
  primaryCta: Cta;
  secondaryCta?: Cta;
  /** Teks kecil di pojok kiri & kanan atas panel. */
  metaLeft?: ReactNode;
  metaRight?: ReactNode;
  /** Chip kecil yang melayang di keempat sudut sekitar judul (hanya layar lebar). Maksimal 4. */
  badges?: { label: string; icon?: ReactNode }[];
  /** Daftar kata yang berjalan di pita bawah panel. */
  marquee?: string[];
  className?: string;
}

export function XRayLensHero({
  eyebrow,
  title,
  titleOutline,
  hiddenTitle,
  description,
  primaryCta,
  secondaryCta,
  metaLeft,
  metaRight,
  badges,
  marquee,
  className,
}: XRayLensHeroProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        className={["xr-hero", marquee?.length ? "xr-has-marquee" : "", className].filter(Boolean).join(" ")}
      >
        {(metaLeft || metaRight) && (
          <motion.div {...beat("extras")} className="xr-meta" aria-hidden>
            <span>{metaLeft}</span>
            <span>{metaRight}</span>
          </motion.div>
        )}

        {badges?.slice(0, 4).map((b, i) => (
          <motion.span
            key={b.label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: BEATS.extras + i * 0.08, duration: 0.5, ease: EASE_OUT }}
            className={`xr-badge xr-badge-${i + 1}`}
          >
            {b.icon}
            {b.label}
          </motion.span>
        ))}

        {marquee && marquee.length > 0 && (
          <motion.div {...beat("extras")} className="xr-marquee">
            <span className="sr-only">{marquee.join(", ")}</span>
            {/* Isi digandakan supaya animasi geser bisa berulang tanpa putus */}
            <div className="xr-marquee-track" aria-hidden>
              {[...marquee, ...marquee].map((m, i) => (
                <span key={i} className="xr-marquee-item">
                  <span className="xr-marquee-dot" />
                  {m}
                </span>
              ))}
            </div>
          </motion.div>
        )}
        {eyebrow && (
          <motion.p {...beat("eyebrow")} className="xr-eyebrow">
            <span aria-hidden className="xr-ping">
              <span />
              <span />
            </span>
            {eyebrow}
          </motion.p>
        )}

        <motion.div {...beat("title")} className="xr-title-wrap">
          <LensHeadline title={title} titleOutline={titleOutline} hiddenTitle={hiddenTitle} />
        </motion.div>

        <motion.p {...beat("description")} className="xr-desc">
          {description}
        </motion.p>

        <motion.div {...beat("actions")} className="xr-actions">
          <div className="xr-cta-row">
            <Link href={primaryCta.href} className="xr-cta xr-cta-primary group">
              {primaryCta.label}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            {secondaryCta && (
              <Link href={secondaryCta.href} className="xr-cta xr-cta-ghost">
                {secondaryCta.label}
              </Link>
            )}
          </div>
          <p className="xr-hint">
            <ScanSearch aria-hidden size={14} />
            <span className="xr-hint-mouse">Arahkan kursor ke judul untuk melihat sisi lainnya</span>
            <span className="xr-hint-touch">Geser jari di atas judul untuk melihat sisi lainnya</span>
          </p>
        </motion.div>
      </section>
    </MotionConfig>
  );
}

export default XRayLensHero;
