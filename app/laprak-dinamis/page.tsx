"use client";

import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { TubelightNavbar } from '@/components/ui/tubelight-navbar';
import { CourseCard } from '@/components/ui/course-design-cards';
import { LAPRAK_CARD_COLUMNS, toCardData, type LaprakRow } from '@/lib/laprak-cards';

type LaprakItem = LaprakRow;

export default function DaftarLaprakDinamis() {
  const [lapraks, setLapraks] = useState<LaprakItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [courseFilter, setCourseFilter] = useState<string>('Semua');

  const fetchLapraks = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('laprak')
        .select(LAPRAK_CARD_COLUMNS)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase fetch error:', error);
        setErrorMsg(error.message);
      } else {
        setLapraks(data || []);
        setErrorMsg(null);
      }
    } catch (err: any) {
      console.error('Unexpected error:', err);
      setErrorMsg(err.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Nama mata kuliah di data bisa beda huruf besar/kecil ("APLIKASI MOBILE" vs "Aplikasi mobile") -> disatukan
  const courseKey = (c: string) => (c || '').trim().toLowerCase();
  const courseLabel = (c: string) => courseKey(c).replace(/\b\w/g, (ch) => ch.toUpperCase());
  const courses = useMemo(
    () => Array.from(new Set(lapraks.map((l) => courseLabel(l.course)).filter(Boolean))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lapraks],
  );
  const visible =
    courseFilter === 'Semua' ? lapraks : lapraks.filter((l) => courseLabel(l.course) === courseFilter);

  useEffect(() => {
    fetchLapraks();

    // Setup Supabase Realtime Subscription
    const channel = supabase
      .channel('laprak-realtime-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'laprak' },
        (payload) => {
          console.log('Perubahan realtime Supabase terdeteksi:', payload);
          fetchLapraks();
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeConnected(true);
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setIsRealtimeConnected(false);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchLapraks]);

  return (
    <>
      {/* Navbar Mobile Top dengan Pengubah Tema */}
      <TubelightNavbar />

      <div
        className="min-h-screen p-8 md:p-20 transition-colors duration-500 pb-32 pt-16 md:pt-20"
        style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-primary)' }}
      >
        <div className="max-w-6xl mx-auto mt-5">
          
          {/* Tombol kembali & Status Realtime */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link
              href="/laprak"
              className="text-[var(--text-secondary)]! no-underline! hover:text-[var(--text-primary)]! transition-colors inline-flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i> Kembali ke Folder
            </Link>

            <div className="flex items-center gap-2">
              {/* Pintasan Editor */}
              <Link
                href="/arel-secret-creator"
                className="text-xs px-3 py-1.5 rounded-full border border-[#1ED760]/30! bg-[#1ED760]/10 text-[#1ED760]! no-underline! hover:bg-[#1ED760]/20 transition flex items-center gap-1.5 font-semibold"
              >
                <i className="fas fa-pen-nib"></i> Editor Laprak
              </Link>

              {/* Indikator Status Realtime */}
              <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full border border-white/10 bg-white/5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isRealtimeConnected ? 'bg-[#1ED760] animate-pulse' : 'bg-yellow-500'
                  }`}
                ></span>
                <span className="opacity-75">
                  {isRealtimeConnected ? 'Realtime Aktif' : 'Menghubungkan...'}
                </span>
                <button
                  onClick={() => {
                    setLoading(true);
                    fetchLapraks();
                  }}
                  title="Segarkan data manual"
                  className="ml-1 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <i className="fas fa-sync-alt text-xs"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/30! bg-[#1ED760]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#1ED760]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1ED760]" /> Laporan Praktikum
            </span>
            <h1 className="mt-3 mb-2 text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]!">
              Arsip Web <span className="text-[#1ED760]">Dinamis</span>
            </h1>
            <p className="m-0 text-[var(--text-secondary)]">
              Kumpulan laporan praktikum yang terhubung langsung &amp; realtime ke database Supabase.
            </p>
          </div>

          {/* Filter mata kuliah */}
          {!loading && courses.length > 1 && (
            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter mata kuliah">
              {['Semua', ...courses].map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={courseFilter === c}
                  onClick={() => setCourseFilter(c)}
                  className={`rounded-full! px-[1rem] py-1.5 text-sm font-semibold transition ${
                    courseFilter === c
                      ? 'bg-[#1ED760] text-black'
                      : 'bg-[var(--bg-glass)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-glass)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {/* Notifikasi Error jika RLS belum dibuka */}
          {errorMsg && (
            <div className="p-4 mb-6 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
              <p className="font-bold mb-1">
                <i className="fas fa-exclamation-triangle me-2"></i> Perhatian Supabase:
              </p>
              <p className="mb-2">{errorMsg}</p>
              <p className="text-xs opacity-80">
                Tip: Jika pesan menyebutkan <em>&apos;row-level security policy&apos;</em>, pastikan telah menambahkan Policy SELECT untuk tabel <code>laprak</code> di dashboard Supabase.
              </p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-16 text-zinc-500">
              <i className="fas fa-spinner fa-spin text-2xl mb-3 block text-[#1ED760]"></i>
              Memuat data realtime dari Supabase...
            </div>
          )}

          {/* Konten Laprak */}
          {!loading && (
            <div className="grid gap-[1.25rem] sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item, idx) => (
                <CourseCard key={item.id || item.slug || idx} data={toCardData(item, idx)} />
              ))}

              {lapraks.length === 0 && !errorMsg && (
                <div className="col-span-full text-center py-16 opacity-60 border border-dashed border-white/10 rounded-2xl">
                  <i className="fas fa-inbox text-3xl mb-3 block opacity-40"></i>
                  <p className="font-semibold mb-1">Belum ada laprak yang dipublikasikan.</p>
                  <p className="text-xs text-zinc-500">
                    Data yang ditambahkan ke tabel <code>laprak</code> di Supabase akan langsung muncul di sini secara otomatis.
                  </p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
}
