"use client";

import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import { VerticalMarquee } from '@/components/ui/vertical-marquee'; 
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';
import { FaqLiquidAccordion, type FaqItem } from '@/components/ui/faq-liquid-accordion';
import { useSiteStatus } from '@/lib/portfolio';
import { Briefcase, GraduationCap, Sparkles, Trophy, Users } from 'lucide-react';

// Isi "Perjalanan Saya" (dari CV)
const journey: FaqItem[] = [
  {
    id: "pendidikan",
    question: "Pendidikan",
    icon: <GraduationCap size={18} />,
    entries: [
      { title: "Universitas Andalas", meta: "2024 – Sekarang", desc: "S1 Informatika, Fakultas Teknologi Informasi", current: true },
      { title: "SMAS Uswatun Hasanah", meta: "2021 – 2024", desc: "Pesantren Terpadu Serambi Mekkah, Padang Panjang" },
      { title: "SMPS Uswatun Hasanah", meta: "2018 – 2021", desc: "Pesantren Terpadu Serambi Mekkah, Padang Panjang" },
      { title: "SDN 078 Bengkulu Utara", meta: "2012 – 2018" },
      { title: "TKIT Bina Iman", meta: "2011 – 2012" },
    ],
  },
  {
    id: "organisasi",
    question: "Organisasi",
    icon: <Users size={18} />,
    entries: [
      { title: "Himpunan Mahasiswa Informatika (HMIF)", meta: "2025/2026", desc: "Divisi INFOMED (Informasi dan Media)", current: true },
      { title: "Dewan Eksekutif Santri (DESAN)", meta: "2023 – 2024", desc: "Sekretaris Umum" },
      { title: "Dewan Eksekutif Santri (DESAN)", meta: "2022 – 2023", desc: "Sekretaris Umum" },
      { title: "OSIS SMPS Uswatun Hasanah", meta: "2020 – 2021", desc: "Bidang Ibadah" },
    ],
  },
  {
    id: "prestasi",
    question: "Prestasi",
    icon: <Trophy size={18} />,
    entries: [
      { title: "Wisudawan Terbaik", meta: "2024", desc: "Pesantren Terpadu Serambi Mekkah, SMAS Uswatun Hasanah" },
      { title: "Juara 2 Lomba KTI", desc: "Se-Kota Padang Panjang" },
    ],
  },
  {
    id: "pengalaman",
    question: "Pengalaman & Proyek",
    icon: <Briefcase size={18} />,
    entries: [
      { title: "Create Pixel Art", meta: "2025", desc: "Membuat web yang mengubah gambar menjadi pixel art." },
      { title: "Progressive Web", meta: "2025", desc: "Membuat web app yang responsif." },
      { title: "RangersPRINT", meta: "2025", desc: "Proyek kewirausahaan." },
    ],
  },
  {
    id: "keahlian",
    question: "Keahlian",
    icon: <Sparkles size={18} />,
    answer: "Fotografi & desain dengan Lightroom dan Figma, videografi dengan After Effects dan Alight Motion.",
    meters: [
      { label: "Menguasai IT", value: 84 },
      { label: "Menyampaikan gagasan dengan baik", value: 88 },
      { label: "Bekerja dalam tim", value: 90 },
    ],
  },
];

// Konfigurasi animasi Framer Motion
const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.8, ease: "easeOut" as const } 
  }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

export default function About() {
  // Status portofolio yang diatur dari /admin (tidak tampil kalau belum ada)
  const status = useSiteStatus();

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
          <li className="nav-item"><Link href="/about" className="nav-link active"><i className="fas fa-user"></i> About Me</Link></li>
          <li className="nav-item"><Link href="/proyek" className="nav-link"><i className="fas fa-images"></i> Proyek</Link></li>
          <li className="nav-item"><Link href="/portofolio" className="nav-link"><i className="fas fa-book-open"></i> Portfolio</Link></li>
          <li className="nav-item"><Link href="/kontak" className="nav-link"><i className="fas fa-envelope"></i> Contact</Link></li>
          <li className="nav-item mt-4"><ThemeToggle /></li>
        </ul>
      </nav>

      <main className="main-content">
        
        {/* ============================================== */}
        {/* HEADER: SATU KARTU KACA (PROFIL KIRI, KARTU TOOLS BERGULIR KANAN) */}
        {/* ============================================== */}
        <div className="container-fluid mt-2 pt-2 px-3 md:px-5">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="ab-card mb-4">
            {/* Kiri: profil */}
            <div className="ab-main">
              <div className="ab-head">
                <motion.img
                  variants={fadeUpVariant}
                  src="/images/profile.jpg"
                  alt="Foto Jardel Poliviera"
                  className="ab-photo"
                />
                <motion.div variants={fadeUpVariant} className="ab-id">
                  <span className="ab-eyebrow">Desain Web & Video Editing</span>
                  <h1 className="ab-name">Jardel Poliviera</h1>
                  <p className="ab-sub">Mahasiswa Informatika • Universitas Andalas</p>
                  {status && (
                    <span className={`ab-status${status.available ? "" : " is-busy"}`} title={status.note || undefined}>
                      <span className="ab-status-dot" aria-hidden />
                      {status.label}
                    </span>
                  )}
                </motion.div>
              </div>

              <motion.p variants={fadeUpVariant} className="ab-bio">
                Saya suka menggabungkan desain dan cerita visual — mulai dari merancang antarmuka web di Figma,
                sampai mengedit video dan motion graphics dengan After Effects, Alight Motion, dan CapCut.
              </motion.p>

              <motion.div variants={fadeUpVariant} className="ab-stats">
                <div className="ab-stat">
                  <strong>S1</strong>
                  <span>Informatika · 2024–sekarang</span>
                </div>
                <div className="ab-stat">
                  <strong>3</strong>
                  <span>Proyek di 2025</span>
                </div>
                <div className="ab-stat">
                  <strong>5</strong>
                  <span>Tools kreatif</span>
                </div>
              </motion.div>

              <motion.div variants={fadeUpVariant} className="ab-foot">
                <div className="ab-contacts">
                  <a href="mailto:jardelpoliviera@gmail.com" className="ab-contact">
                    <i className="fas fa-envelope"></i> jardelpoliviera@gmail.com
                  </a>
                  <a href="tel:+6282269727118" className="ab-contact">
                    <i className="fas fa-phone"></i> +62 822 6972 7118
                  </a>
                </div>
                <div className="ab-socials">
                  <a href="https://www.instagram.com/areljrdl/" target="_blank" rel="noopener noreferrer" className="ab-social">
                    <i className="fab fa-instagram"></i> Instagram
                  </a>
                  <a href="https://www.linkedin.com/in/jardel-poliviera-51288a320/" target="_blank" rel="noopener noreferrer" className="ab-social">
                    <i className="fab fa-linkedin"></i> LinkedIn
                  </a>
                </div>
              </motion.div>
            </div>

            {/* Kanan: kartu tools yang bergulir, di dalam kartu yang sama */}
            <motion.div variants={fadeUpVariant} className="ab-side">
              <VerticalMarquee columns={2} className="h-full" />
            </motion.div>
          </motion.div>
        </div>

        {/* ============================================== */}
        {/* PERJALANAN SAYA (ACCORDION LIQUID, ISI DARI CV) */}
        {/* ============================================== */}
        <motion.div
          className="container-fluid mt-5 pt-3 px-3 md:px-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUpVariant}
        >
          <FaqLiquidAccordion
            items={journey}
            title="Perjalanan Saya"
            subtitle="Pendidikan, organisasi, prestasi, proyek, dan keahlian saya."
            defaultOpenId="pendidikan"
            searchPlaceholder="Cari, misalnya “HMIF”"
          />
        </motion.div>

        <div className="pb-28"></div>
        
      </main>
    </>
  );
}
