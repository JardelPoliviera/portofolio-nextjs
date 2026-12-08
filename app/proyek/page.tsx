"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';
import ProjectShowcase from '@/components/project-showcase';
import { useProjects } from '@/lib/portfolio';

export default function ProyekPage() {
  // Proyek dari Supabase (dikelola di /admin); kalau gagal, otomatis pakai data bawaan
  const projects = useProjects();

  return (
    <>
      {/* --- NAVBAR MOBILE --- */}
      <TubelightNavbar />

      {/* --- SIDEBAR DESKTOP --- */}
      <nav className="sidebar d-none d-md-flex flex-column z-50">
        <div className="brand-section mb-4">
          <h4><i className="text-success"></i>Arel&apos;S Portofolio</h4>
        </div>
        <ul className="nav flex-column">
          <li className="nav-item"><Link href="/" className="nav-link"><i className="fas fa-home"></i> Home</Link></li>
          <li className="nav-item"><Link href="/about" className="nav-link"><i className="fas fa-user"></i> About Me</Link></li>
          <li className="nav-item"><Link href="/proyek" className="nav-link active"><i className="fas fa-images"></i> Proyek</Link></li>
          <li className="nav-item"><Link href="/portofolio" className="nav-link"><i className="fas fa-book-open"></i> Portfolio</Link></li>
          <li className="nav-item"><Link href="/kontak" className="nav-link"><i className="fas fa-envelope"></i> Contact</Link></li>
          <li className="nav-item mt-4"><ThemeToggle /></li>
        </ul>
      </nav>

      <main className="main-content d-flex flex-column min-vh-100 p-0">
        <div className="flex-grow-1 px-1 py-4 p-md-5 mt-5 mt-md-0 z-10 w-full max-w-6xl mx-auto">

          {/* JUDUL HALAMAN */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-6 md:mb-8"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/30! bg-[#1ED760]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#1ED760]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1ED760]" /> Showcase
            </span>
            <h1 className="mt-3 mb-2 text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]!">
              Proyek <span className="text-[#1ED760]">Saya</span>
            </h1>
            <p className="m-0 max-w-2xl text-base md:text-lg text-[var(--text-secondary)]">
              Karya desain UI/UX dan web yang pernah saya buat. Klik kartu untuk membuka proyeknya.
            </p>
          </motion.header>

          {/* CAROUSEL PROYEK */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            aria-label="Carousel proyek"
          >
            {projects ? (
              <ProjectShowcase projects={projects} />
            ) : (
              <div className="h-[420px] md:h-[clamp(440px,46vw,560px)] rounded-3xl border border-[var(--border-glass)] bg-[var(--bg-glass)] animate-pulse" />
            )}
            <p className="mt-3 mb-0 text-center text-xs text-[var(--text-secondary)] opacity-70">
              <i className="fas fa-hand-pointer me-1" /> Klik kartu depan untuk membuka · geser atau klik kartu samping untuk berpindah
            </p>
          </motion.section>

          {/* DAFTAR PROYEK (bisa diklik langsung) */}
          <h2 className="mt-5 mb-4 text-2xl md:text-3xl font-bold text-[var(--text-primary)]!">Semua Proyek</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {!projects &&
              Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="aspect-[16/13] rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-glass)] animate-pulse" />
              ))}
            {projects?.map((p) => (
              <a
                key={p.id ?? p.title}
                href={p.href || undefined}
                target={p.href ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-glass)] no-underline! transition hover:-translate-y-1 hover:border-[#1ED760]/50! hover:shadow-[0_10px_30px_rgba(30,215,96,0.12)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-black/30">
                  {p.status === 'proses' && (
                    <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-[#1ED760] backdrop-blur">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1ED760] animate-pulse" /> Sedang dikerjakan
                    </span>
                  )}
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={`Tampilan proyek ${p.title}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#1ED760]/50">
                      <i className="fas fa-image fa-2x" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="m-0 text-[11px] font-semibold uppercase tracking-wider text-[#1ED760]">{p.category}</p>
                  <h3 className="mt-1 mb-1 text-lg font-bold text-[var(--text-primary)]!">{p.title}</h3>
                  <p className="m-0 text-sm text-[var(--text-secondary)]">
                    {p.description} <i className="fas fa-arrow-up-right-from-square ms-1 text-xs opacity-60 group-hover:opacity-100" />
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="pb-28"></div>
      </main>
    </>
  );
}
