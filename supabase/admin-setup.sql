-- =====================================================================
-- SETUP HALAMAN ADMIN (/admin)
-- Jalankan sekali di Supabase → SQL Editor → New query → Run.
-- Aman dijalankan ulang (tidak menghapus data yang sudah ada).
-- Tabel laprak TIDAK disentuh.
--
-- Sebelum menjalankan:
--   1. Supabase → Authentication → Users → Add user → Create new user
--      (isi email + password admin, centang "Auto Confirm User").
--   2. Ganti EMAIL_ADMIN_ANDA di bagian paling bawah dengan email itu.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. ADMIN: hanya akun yang terdaftar di tabel ini yang bisa mengelola
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admin melihat dirinya" on public.admins;
create policy "admin melihat dirinya" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- 2. PROYEK (halaman /proyek)
-- ---------------------------------------------------------------------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null default '' check (char_length(category) <= 120),
  description text not null default '' check (char_length(description) <= 600),
  image_url text not null default '',
  href text not null default '',
  status text not null default 'selesai' check (status in ('selesai', 'proses')),
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.portfolio_projects enable row level security;

drop policy if exists "proyek dibaca publik" on public.portfolio_projects;
create policy "proyek dibaca publik" on public.portfolio_projects
  for select to anon, authenticated using (visible or public.is_admin());

drop policy if exists "proyek dikelola admin" on public.portfolio_projects;
create policy "proyek dikelola admin" on public.portfolio_projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Isi awal = 5 proyek yang sekarang ada di situs (hanya kalau tabel masih kosong)
insert into public.portfolio_projects (title, category, description, image_url, href, sort_order)
select * from (values
  ('Chroma', 'UI/UX · Web App', 'Desain antarmuka aplikasi web di Figma', '/images/proyek/chroma.webp', 'https://steel-thank-36339945.figma.site', 1),
  ('Kasir', 'UI/UX · Point of Sales', 'Desain aplikasi kasir untuk toko', '/images/proyek/kasir.webp', 'https://chief-pulp-90892905.figma.site', 2),
  ('RangerPRINT', 'UI/UX · Platform Bisnis', 'Desain platform layanan percetakan', '/images/proyek/rangerprint.webp', 'https://barn-kneel-77891323.figma.site', 3),
  ('Create Pixel Art', 'UI/UX · Desain Web', 'Desain web untuk membuat pixel art', '/images/proyek/create-pixel-art.webp', 'https://eject-blend-03291930.figma.site/', 4),
  ('Progressive Web', 'Web Dev · HTML/CSS', 'Proyek desain web responsif', '/images/proyek/progressive-web.webp', 'https://jardelpoliviera.github.io/Project-DesainWeb-Jardel/about.html', 5)
) as v (title, category, description, image_url, href, sort_order)
where not exists (select 1 from public.portfolio_projects);

-- ---------------------------------------------------------------------
-- 3. STATUS PORTOFOLIO (badge di kartu profil About)
-- ---------------------------------------------------------------------
create table if not exists public.site_status (
  id smallint primary key default 1 check (id = 1),
  available boolean not null default true,
  label text not null default 'Terbuka untuk proyek' check (char_length(label) between 1 and 60),
  note text not null default '' check (char_length(note) <= 200),
  updated_at timestamptz not null default now()
);
alter table public.site_status enable row level security;
insert into public.site_status (id) values (1) on conflict (id) do nothing;

drop policy if exists "status dibaca publik" on public.site_status;
create policy "status dibaca publik" on public.site_status
  for select to anon, authenticated using (true);

drop policy if exists "status diubah admin" on public.site_status;
create policy "status diubah admin" on public.site_status
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. PESAN DARI FORM KONTAK
--    Pengunjung hanya bisa MENGIRIM; hanya admin yang bisa membaca.
-- ---------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  subject text not null default '' check (char_length(subject) <= 60),
  message text not null check (char_length(message) between 1 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

drop policy if exists "pesan dikirim publik" on public.contact_messages;
create policy "pesan dikirim publik" on public.contact_messages
  for insert to anon, authenticated with check (is_read = false);

drop policy if exists "pesan dibaca admin" on public.contact_messages;
create policy "pesan dibaca admin" on public.contact_messages
  for select to authenticated using (public.is_admin());

drop policy if exists "pesan diubah admin" on public.contact_messages;
create policy "pesan diubah admin" on public.contact_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "pesan dihapus admin" on public.contact_messages;
create policy "pesan dihapus admin" on public.contact_messages
  for delete to authenticated using (public.is_admin());

-- Pesan baru langsung muncul di /admin tanpa muat ulang (Realtime)
do $$
begin
  alter publication supabase_realtime add table public.contact_messages;
exception when duplicate_object or undefined_object then null;
end $$;

-- ---------------------------------------------------------------------
-- 5. PENYIMPANAN GAMBAR PROYEK (bucket publik "proyek")
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('proyek', 'proyek', true)
on conflict (id) do nothing;

drop policy if exists "gambar proyek diunggah admin" on storage.objects;
create policy "gambar proyek diunggah admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'proyek' and public.is_admin());

drop policy if exists "gambar proyek diubah admin" on storage.objects;
create policy "gambar proyek diubah admin" on storage.objects
  for update to authenticated using (bucket_id = 'proyek' and public.is_admin());

drop policy if exists "gambar proyek dihapus admin" on storage.objects;
create policy "gambar proyek dihapus admin" on storage.objects
  for delete to authenticated using (bucket_id = 'proyek' and public.is_admin());

-- ---------------------------------------------------------------------
-- 6. JADIKAN AKUNMU ADMIN — ganti EMAIL_ADMIN_ANDA (biarkan tanda kutip)
-- ---------------------------------------------------------------------
insert into public.admins (user_id)
select id from auth.users where email = 'EMAIL_ADMIN_ANDA'
on conflict (user_id) do nothing;

-- Cek: hasilnya harus 1 baris. Kalau 0, email di atas belum cocok.
select count(*) as jumlah_admin from public.admins;
