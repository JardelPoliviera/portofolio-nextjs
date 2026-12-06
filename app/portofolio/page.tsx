"use client";

import GlassFolder from '@/components/ui/glass-folder-cards';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';
import { CourseCard } from '@/components/ui/course-design-cards';
import { supabase } from '@/lib/supabase';
import { LAPRAK_CARD_COLUMNS, toCardData, type LaprakRow } from '@/lib/laprak-cards';

// Halaman Portfolio: khusus laporan praktikum (laprak).
// Proyek desain & web ada di halaman /proyek.
const LATEST_COUNT = 6;

export default function Portfolio() {
  const [latest, setLatest] = useState<LaprakRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    supabase
      .from('laprak')
      .select(LAPRAK_CARD_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(LATEST_COUNT)
      .then(({ data, error }) => {
        if (error) setFailed(true);
        setLatest((data as LaprakRow[]) || []);
      });
  }, []);

  return (
    <>
      {/* --- NAVBAR MOBILE --- */}
      <TubelightNavbar />

      {/* --- SIDEBAR DESKTOP --- */}
      <nav className="sidebar d-none d-md-flex flex-column z-50">
        <div className="brand-section mb-4">
          <h4><i className="text-success"></i>Arel'S Portofolio</h4>
        </div>
        <ul className="nav flex-column">
          <li className="nav-item"><Link href="/" className="nav-link"><i className="fas fa-home"></i> Home</Link></li>
          <li className="nav-item"><Link href="/about" className="nav-link"><i className="fas fa-user"></i> About Me</Link></li>
          <li className="nav-item"><Link href="/proyek" className="nav-link"><i className="fas fa-images"></i> Proyek</Link></li>
          <li className="nav-item"><Link href="/portofolio" className="nav-link active"><i className="fas fa-book-open"></i> Portfolio</Link></li>
          <li className="nav-item"><Link href="/kontak" className="nav-link"><i className="fas fa-envelope"></i> Contact</Link></li>
          <li className="nav-item mt-4"><ThemeToggle /></li>
        </ul>
      </nav>

      <main className="main-content d-flex flex-column min-vh-100 p-0">
        <div className="flex-grow-1 px-1 py-4 p-md-5 mt-5 mt-md-0 z-10 w-full max-w-6xl mx-auto">

          {/* ========================================= */}
          {/* JUDUL HALAMAN */}
          {/* ========================================= */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-6 md:mb-8"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/30! bg-[#1ED760]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#1ED760]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1ED760]" /> Portofolio
            </span>
            <h1 className="mt-3 mb-2 text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]!">
              Arsip <span className="text-[#1ED760]">Praktikum</span>
            </h1>
            <p className="m-0 max-w-2xl text-base md:text-lg text-[var(--text-secondary)]">
              Laporan praktikum kuliah saya. Proyek desain dan web ada di halaman{' '}
              <Link href="/proyek" className="text-[#1ED760]! font-semibold">Proyek</Link>.
            </p>
          </motion.header>

          {/* ========================================= */}
          {/* LAPRAK TERBARU (dari Supabase) */}
          {/* ========================================= */}
          <section aria-labelledby="laprak-terbaru">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <h2 id="laprak-terbaru" className="m-0 text-2xl md:text-3xl font-bold text-[var(--text-primary)]!">Laprak Terbaru</h2>
              <Link
                href="/laprak-dinamis"
                className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/30! bg-[#1ED760]/10 px-4 py-1.5 text-sm font-semibold text-[#1ED760]! no-underline! transition hover:bg-[#1ED760]/20"
              >
                Lihat semua laprak <i className="fas fa-arrow-right text-xs" />
              </Link>
            </div>

            <div className="grid gap-[1.25rem] sm:grid-cols-2 lg:grid-cols-3">
              {latest === null &&
                Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="h-64 animate-pulse rounded-3xl bg-[var(--bg-glass)]" />
                ))}
              {latest?.map((row, idx) => (
                <CourseCard key={row.id || row.slug || idx} data={toCardData(row, idx)} />
              ))}
              {latest !== null && latest.length === 0 && (
                <p className="col-span-full m-0 rounded-2xl border border-dashed border-[var(--border-glass)] p-6 text-center text-[var(--text-secondary)]">
                  {failed ? 'Laprak terbaru gagal dimuat. Coba buka ' : 'Belum ada laprak dinamis. Lihat '}
                  <Link href="/laprak-dinamis" className="text-[#1ED760]!">arsip dinamis</Link>.
                </p>
              )}
            </div>
          </section>

          {/* ========================================= */}
          {/* ARSIP LAMA (HTML statis) — link sama seperti di /laprak */}
          {/* ========================================= */}
          <div className="mt-5 pt-4 flex flex-col md:flex-row md:items-end md:justify-between gap-1">
            <h2 className="m-0 text-2xl md:text-3xl font-bold text-[var(--text-primary)]!">Arsip Folder</h2>
            <p className="m-0 text-sm text-[var(--text-secondary)]">Klik folder untuk membuka isinya</p>
          </div>

          <div className="relative grid grid-cols-[repeat(auto-fit,minmax(17rem,1fr))] items-end justify-items-center gap-x-8 gap-y-2 mt-2">
            <GlassFolder
              label="Web (Statis)"
              meta="HTML Lama"
              appearDelay={0}
              files={[
                { name: "Laprak 9", meta: "Pemrograman Web", link: "/laprak9.html" },
                { name: "Laprak 8", meta: "Pemrograman Web", link: "/laprak8.html" },
                { name: "Laprak 7", meta: "Pemrograman Web", link: "/laprak7.html" },
                { name: "Laprak 6", meta: "Pemrograman Web", link: "/laprak6.html" }
              ]}
            />
            <GlassFolder
              label="Aplikasi Mobile"
              meta="HTML Lama"
              appearDelay={150}
              files={[
                { name: "Modul 4", meta: "Aplikasi Mobile", link: "/LaprakAplikasiMobile-4.html" },
                { name: "Modul 3", meta: "Aplikasi Mobile", link: "/LaprakAplikasiMobile-3.html" },
                { name: "Modul 2", meta: "Aplikasi Mobile", link: "/LaprakAplikasiMobile-2.html" },
                { name: "Modul 1", meta: "Aplikasi Mobile", link: "/LaprakAplikasiMobile-1.html" }
              ]}
            />
            <GlassFolder
              label="Web Baru"
              meta="Proyek Dinamis"
              appearDelay={300}
              files={[
                { name: "Buka Arsip Dinamis", meta: "Data Supabase", link: "/laprak-dinamis" }
              ]}
            />
          </div>
        </div>

        <div className="pb-28"></div>
      </main>
    </>
  );
}
