import type { CardColor, CardData, ContentStats } from '@/components/ui/course-design-cards';

export interface LaprakRow {
  id?: number | string;
  title: string;
  course: string;
  slug: string;
  created_at?: string;
  content?: unknown;
}

// Kolom yang diambil dari Supabase untuk kartu (content dipakai untuk menghitung isi)
export const LAPRAK_CARD_COLUMNS = 'id, title, course, slug, created_at, content';

export function courseColor(course: string): CardColor {
  const c = (course || '').toLowerCase();
  if (c.includes('mobile')) return 'green';
  if (c.includes('web')) return 'blue';
  if (c.includes('data') || c.includes('basis')) return 'red';
  return 'orange';
}

export function contentStats(content: unknown): ContentStats {
  const stats: ContentStats = { text: 0, code: 0, image: 0, table: 0 };
  if (!Array.isArray(content)) return stats;
  for (const cell of content as { type?: string }[]) {
    if (cell?.type === 'text') stats.text++;
    else if (cell?.type === 'code') stats.code++;
    else if (cell?.type === 'image') stats.image++;
    else if (cell?.type === 'table') stats.table++;
  }
  return stats;
}

export function formatTanggal(iso?: string) {
  if (!iso) return 'Baru saja';
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function toCardData(row: LaprakRow, idx = 0): CardData {
  return {
    id: row.id ?? row.slug ?? idx,
    color: courseColor(row.course),
    date: formatTanggal(row.created_at),
    title: row.title,
    description: row.course,
    stats: contentStats(row.content),
    // Link laprak tetap /laprak/<slug> — sama seperti sebelumnya
    href: `/laprak/${row.slug}`,
    editHref: `/arel-secret-creator?slug=${row.slug}`,
  };
}
