"use client";

import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { VerticalMarquee } from '@/components/ui/vertical-marquee'; 
import { useState } from 'react';
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';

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
  const [openAccordion, setOpenAccordion] = useState<string | null>("collapseOne");

  const toggleAccordion = (id: string) => {
    setOpenAccordion(prev => (prev === id ? null : id));
  };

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
        {/* PERJALANAN SAYA (ACCORDION BERANIMASI) */}
        {/* ============================================== */}
        <motion.div 
          className="container-fluid mt-5 pt-3 px-3 md:px-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
        >
          <motion.h3 variants={fadeUpVariant} className="fw-bold mb-4 text-[var(--text-primary)]">Perjalanan Saya</motion.h3>
          
          <div className="accordion custom-accordion" id="accordionAbout">
              
            {/* Bagian Pendidikan */}
            <motion.div variants={fadeUpVariant} className="accordion-item mb-3 rounded-2xl overflow-hidden border border-[var(--border-glass)]" style={{ backgroundColor: "var(--bg-glass)" }}>
              <h2 className="accordion-header m-0">
                <button 
                  className={`w-full flex items-center justify-between p-4 text-start font-semibold transition-colors duration-200 ${
                    openAccordion === 'collapseOne' ? 'bg-[var(--bg-glass-hover)] text-[#1ED760]' : 'text-[var(--text-primary)] hover:bg-[var(--bg-glass-hover)]'
                  }`}
                  type="button" 
                  onClick={() => toggleAccordion('collapseOne')}
                >
                  <span className="flex items-center gap-3">
                    <i className="fas fa-graduation-cap text-[#1ED760] text-lg"></i>
                    <span className="text-base font-semibold">Pendidikan (Education)</span>
                  </span>
                  <i className={`fas fa-chevron-down text-sm transition-transform duration-300 ${openAccordion === 'collapseOne' ? 'rotate-180 text-[#1ED760]' : 'opacity-60'}`}></i>
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {openAccordion === 'collapseOne' && (
                  <motion.div
                    key="content-edu"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 border-t border-[var(--border-glass)]" style={{ color: "var(--text-secondary)" }}>
                      <ul className="list-unstyled mb-0">
                        <li className="mb-3">
                          <strong className="text-[var(--text-primary)]">Universitas Andalas</strong> 
                          <span className="badge bg-[#1ED760] text-black float-end font-bold px-2.5 py-1 rounded-full text-xs">2024 - Sekarang</span><br />
                          <small className="opacity-80">S1 Informatika</small>
                        </li>
                        <li className="mb-3">
                          <strong className="text-[var(--text-primary)]">SMA Uswatun Hasanah</strong> 
                          <span className="badge border border-[var(--text-primary)]/40! text-[var(--text-primary)] float-end px-2.5 py-1 rounded-full text-xs">2021 - 2024</span><br />
                          <small className="opacity-80">Pesantren Terpadu Serambi Mekkah</small>
                        </li>
                        <li className="mb-3">
                          <strong className="text-[var(--text-primary)]">SMP Uswatun Hasanah</strong> 
                          <span className="badge border border-[var(--text-primary)]/40! text-[var(--text-primary)] float-end px-2.5 py-1 rounded-full text-xs">2018 - 2021</span><br />
                          <small className="opacity-80">Pesantren Terpadu Serambi Mekkah</small>
                        </li>
                        <li>
                          <strong className="text-[var(--text-primary)]">SDN 078 Bengkulu Utara</strong> 
                          <span className="badge border border-[var(--text-primary)]/40! text-[var(--text-primary)] float-end px-2.5 py-1 rounded-full text-xs">2012 - 2018</span><br />
                        </li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Bagian Pengalaman */}
            <motion.div variants={fadeUpVariant} className="accordion-item mb-3 rounded-2xl overflow-hidden border border-[var(--border-glass)]" style={{ backgroundColor: "var(--bg-glass)" }}>
              <h2 className="accordion-header m-0">
                <button 
                  className={`w-full flex items-center justify-between p-4 text-start font-semibold transition-colors duration-200 ${
                    openAccordion === 'collapseTwo' ? 'bg-[var(--bg-glass-hover)] text-[#1ED760]' : 'text-[var(--text-primary)] hover:bg-[var(--bg-glass-hover)]'
                  }`}
                  type="button" 
                  onClick={() => toggleAccordion('collapseTwo')}
                >
                  <span className="flex items-center gap-3">
                    <i className="fas fa-briefcase text-[#1ED760] text-lg"></i>
                    <span className="text-base font-semibold">Pengalaman (Experience)</span>
                  </span>
                  <i className={`fas fa-chevron-down text-sm transition-transform duration-300 ${openAccordion === 'collapseTwo' ? 'rotate-180 text-[#1ED760]' : 'opacity-60'}`}></i>
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {openAccordion === 'collapseTwo' && (
                  <motion.div
                    key="content-exp"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 border-t border-[var(--border-glass)] flex flex-col gap-3" style={{ color: "var(--text-secondary)" }}>
                      <div>
                        <p className="mb-1 text-[var(--text-primary)] font-semibold">Create Pixel Art <span className="text-xs opacity-60 font-normal">(2025)</span></p>
                        <p className="text-sm opacity-80 mb-0">Membuat web yang mengubah gambar menjadi pixel art.</p>
                      </div>
                      <hr className="m-0 border-[var(--border-glass)]" />
                      <div>
                        <p className="mb-1 text-[var(--text-primary)] font-semibold">Progressive web <span className="text-xs opacity-60 font-normal">(2025)</span></p>
                        <p className="text-sm opacity-80 mb-0">Membuat web app yang responsif.</p>
                      </div>
                      <hr className="m-0 border-[var(--border-glass)]" />
                      <div>
                        <p className="mb-1 text-[var(--text-primary)] font-semibold">RangersPRINT <span className="text-xs opacity-60 font-normal">(2025)</span></p>
                        <p className="text-sm opacity-80 mb-0">Project Kewirausahaan.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Bagian Keahlian */}
            <motion.div variants={fadeUpVariant} className="accordion-item mb-3 rounded-2xl overflow-hidden border border-[var(--border-glass)]" style={{ backgroundColor: "var(--bg-glass)" }}>
              <h2 className="accordion-header m-0">
                <button 
                  className={`w-full flex items-center justify-between p-4 text-start font-semibold transition-colors duration-200 ${
                    openAccordion === 'collapseThree' ? 'bg-[var(--bg-glass-hover)] text-[#1ED760]' : 'text-[var(--text-primary)] hover:bg-[var(--bg-glass-hover)]'
                  }`}
                  type="button" 
                  onClick={() => toggleAccordion('collapseThree')}
                >
                  <span className="flex items-center gap-3">
                    <i className="fas fa-code text-[#1ED760] text-lg"></i>
                    <span className="text-base font-semibold">Keahlian (Skills)</span>
                  </span>
                  <i className={`fas fa-chevron-down text-sm transition-transform duration-300 ${openAccordion === 'collapseThree' ? 'rotate-180 text-[#1ED760]' : 'opacity-60'}`}></i>
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {openAccordion === 'collapseThree' && (
                  <motion.div
                    key="content-skills"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 border-t border-[var(--border-glass)] flex flex-col gap-3" style={{ color: "var(--text-secondary)" }}>
                      <div>
                        <p className="mb-1 text-[var(--text-primary)] font-semibold">Fotografi & Design</p>
                        <small className="opacity-80">Lightroom & Figma</small>
                      </div>
                      <hr className="m-0 border-[var(--border-glass)]" />
                      <div>
                        <p className="mb-1 text-[var(--text-primary)] font-semibold">Videografi</p>
                        <small className="opacity-80">After Effects & Alight Motion</small>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

          </div>
        </motion.div>

        <div className="pb-28"></div>
        
      </main>
    </>
  );
}
