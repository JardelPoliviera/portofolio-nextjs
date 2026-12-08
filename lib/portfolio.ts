"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

// Data yang dikelola dari halaman /admin (tabel dibuat oleh supabase/admin-setup.sql).
// Kalau tabel belum ada / Supabase gagal dihubungi, situs tetap memakai data bawaan di bawah.

export const PROJECTS_TABLE = "portfolio_projects";
export const STATUS_TABLE = "site_status";
export const MESSAGES_TABLE = "contact_messages";
export const PROJECT_BUCKET = "proyek";

export type ProjectStatus = "selesai" | "proses";

export interface ProjectItem {
  id?: string;
  title: string;
  category: string;
  description: string;
  image: string;
  href: string;
  status?: ProjectStatus;
}

export interface ProjectRow {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  href: string;
  status: ProjectStatus;
  visible: boolean;
  sort_order: number;
  created_at: string;
}

export interface SiteStatus {
  available: boolean;
  label: string;
  note: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// Proyek bawaan — gambar dari folder public/images
export const DEFAULT_PROJECTS: ProjectItem[] = [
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

export const rowToItem = (r: ProjectRow): ProjectItem => ({
  id: r.id,
  title: r.title,
  category: r.category,
  description: r.description,
  image: r.image_url,
  href: r.href,
  status: r.status,
});

// Supabase yang menggantung tidak boleh membuat halaman kosong selamanya
function withTimeout<T>(p: PromiseLike<T>, ms = 6000): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<T>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
}

export async function fetchProjects(): Promise<ProjectItem[]> {
  try {
    const { data, error } = await withTimeout(
      supabase
        .from(PROJECTS_TABLE)
        .select("*")
        .eq("visible", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    );
    if (error || !data || data.length === 0) return DEFAULT_PROJECTS;
    return (data as ProjectRow[]).map(rowToItem);
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function fetchSiteStatus(): Promise<SiteStatus | null> {
  try {
    const { data, error } = await withTimeout(supabase.from(STATUS_TABLE).select("*").eq("id", 1).maybeSingle());
    if (error || !data) return null;
    return data as SiteStatus;
  } catch {
    return null;
  }
}

/** Daftar proyek publik. null = masih memuat. */
export function useProjects() {
  const [projects, setProjects] = useState<ProjectItem[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchProjects().then((p) => alive && setProjects(p));
    return () => {
      alive = false;
    };
  }, []);
  return projects;
}

/** Status portofolio. null = belum ada / gagal dimuat (badge tidak ditampilkan). */
export function useSiteStatus() {
  const [status, setStatus] = useState<SiteStatus | null>(null);
  useEffect(() => {
    let alive = true;
    fetchSiteStatus().then((s) => alive && setStatus(s));
    return () => {
      alive = false;
    };
  }, []);
  return status;
}
