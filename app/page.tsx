"use client";

import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import { SqueezeCarousel, type SqueezeSlide } from '@/components/ui/squeeze-carousel';
import { motion, type Variants } from 'framer-motion';
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';
import { XRayLensHero } from '@/components/ui/xray-lens-hero';
import { Camera, Clapperboard, PenTool, Sparkles, Users } from 'lucide-react';
import { FaqLiquidAccordion, type FaqItem } from '@/components/ui/faq-liquid-accordion';

// Hiasan hero: chip keahlian di sudut & pita kata yang berjalan di bawah
const heroBadges = [
  { label: 'Video Editing', icon: <Clapperboard size={14} /> },
  { label: 'UI/UX Design', icon: <PenTool size={14} /> },
  { label: 'Motion Graphics', icon: <Sparkles size={14} /> },
  { label: 'Fotografi', icon: <Camera size={14} /> },
];
const heroMarquee = ['Video Editing', 'Motion Graphics', 'UI/UX Design', 'Fotografi', 'Post Design', 'After Effects', 'Figma', 'CapCut', 'Alight Motion', 'Lightroom'];

// Isi accordion "Keahlian Tambahan"
const skillDetails: FaqItem[] = [
  {
    id: "foto-desain",
    question: "Fotografi & Design",
    icon: <Camera size={18} />,
    answer: "Mengolah warna dan pencahayaan foto di Lightroom, serta merancang antarmuka dan prototipe web di Figma.",
  },
  {
    id: "videografi",
    question: "Videografi",
    icon: <Clapperboard size={18} />,
    answer: "Mengedit video dan membuat motion graphics dengan After Effects, Alight Motion, dan CapCut.",
  },
  {
    id: "soft-skill",
    question: "Soft Skill",
    icon: <Users size={18} />,
    meters: [
      { label: "Menguasai IT", value: 84 },
      { label: "Menyampaikan gagasan dengan baik", value: 88 },
      { label: "Bekerja dalam tim", value: 90 },
    ],
  },
];

// --- DATA UNTUK FEATURED HIGHLIGHTS ---
const highlightSlides: SqueezeSlide[] = [
  {
    id: "github",
    title: "Github",
    description: "Akun Github saya, tempat menyimpan berbagai source code proyek.",
    image: "/images/github.png",
    imageAlt: "Github Profile",
    action: "Kunjungi Github",
    href: "https://github.com/JardelPoliviera",
    target: "_blank"
  },
  {
    id: "linkedin",
    title: "LinkedIn",
    description: "Profil profesional dan pengalaman kerja saya.",
    image: "/images/linkedin.png",
    imageAlt: "LinkedIn Profile",
    action: "Mari Terhubung",
    href: "https://linkedin.com/in/jardel-poliviera-51288a320/",
    target: "_blank"
  },
  {
    id: "after-effects",
    title: "After Effects",
    description: "My video editing and motion graphics projects.",
    image: "/images/after.png",
    imageAlt: "After Effects Project",
    action: "Lihat Karya",
    href: "/portofolio",
    target: "_self"
  }
];

// --- KONFIGURASI ANIMASI FRAMER MOTION ---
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
    transition: {
      staggerChildren: 0.15
    }
  }
};

export default function Home() {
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
          <li className="nav-item"><Link href="/" className="nav-link active"><i className="fas fa-home"></i> Home</Link></li>
          <li className="nav-item"><Link href="/about" className="nav-link"><i className="fas fa-user"></i> About Me</Link></li>
          <li className="nav-item"><Link href="/proyek" className="nav-link"><i className="fas fa-images"></i> Proyek</Link></li>
          <li className="nav-item"><Link href="/portofolio" className="nav-link"><i className="fas fa-book-open"></i> Portfolio</Link></li>
          <li className="nav-item"><Link href="/kontak" className="nav-link"><i className="fas fa-envelope"></i> Contact</Link></li>
          <li className="nav-item mt-4"><ThemeToggle /></li>
          <div className="mt-auto p-3">
           <Link href="/arel-secret-creator" className="text-[var(--text-secondary)]! opacity-50 hover:opacity-100 transition" title="Creator Access">
             <i className="fas fa-lock fa-sm"></i>
           </Link>
          </div>
        </ul>
      </nav>

      <main className="main-content">
        
        {/* ========================================= */}
        {/* HERO — X-RAY LENS */}
        {/* ========================================= */}
        <XRayLensHero
          title="Jardel Poli"
          titleOutline="viera"
          hiddenTitle="Design & Editing"
          description="Mahasiswa Informatika yang memiliki ketertarikan pada Video Editing, desain, dan fotografi."
          primaryCta={{ label: "Lihat Portfolio", href: "/portofolio" }}
          secondaryCta={{ label: "Hubungi Saya", href: "/kontak" }}
          metaLeft="Portofolio — Informatika"
          metaRight="Design · Video · Foto"
          badges={heroBadges}
          marquee={heroMarquee}
        />

        {/* ========================================= */}
        {/* CAROUSEL HIGHLIGHTS */}
        {/* ========================================= */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUpVariant}
        >
          <h4 className="fw-bold mb-3 mt-5 text-[var(--text-primary)]">Featured Highlights</h4>
          <div className="mb-5 w-full rounded-2xl overflow-hidden border border-[var(--border-glass)] bg-[var(--bg-glass)] shadow-xl p-2 pb-0">
            <SqueezeCarousel 
              slides={highlightSlides} 
              accent="#1ED760" 
              accentForeground="#000000"
              autoplay={true}
              interval={5000}
            />
          </div>
        </motion.div>

        {/* ========================================= */}
        {/* SKILLS SECTION */}
        {/* ========================================= */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
        >
          <motion.h4 variants={fadeUpVariant} className="fw-bold mb-3 mt-5 text-[var(--text-primary)]">Skill</motion.h4>
          <div className="row g-4 mb-5">
            {[
              { title: 'Web Design', icon: 'fa-paint-brush' },
              { title: 'Video Editing', icon: 'fa-photo-film' },
              { title: 'Fotografi', icon: 'fa-camera-alt' },
              { title: 'Post Design', icon: 'fa-clone' }
            ].map((skill, index) => (
              <motion.div variants={fadeUpVariant} className="col-6 col-md-3" key={index}>
                <div className="spotify-card text-center p-4">
                  <i className={`fas ${skill.icon} fa-3x mb-3 text-[#1ED760]`}></i>
                  <h5 className="text-[var(--text-primary)]">{skill.title}</h5>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bagian Keahlian (Accordion Liquid) */}
        <motion.div
          className="mb-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUpVariant}
        >
          <FaqLiquidAccordion
            items={skillDetails}
            title="Keahlian Tambahan"
            subtitle="Tools yang saya pakai dan kemampuan pendukung."
            searchable={false}
          />
        </motion.div>

        <div className="pb-28"></div>
        
      </main>
    </>
  );
}
