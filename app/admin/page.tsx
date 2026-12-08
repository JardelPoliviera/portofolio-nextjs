"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { PostgrestError, Session } from "@supabase/supabase-js";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Inbox,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  Reply,
  Trash,
  Upload,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  MESSAGES_TABLE,
  PROJECTS_TABLE,
  PROJECT_BUCKET,
  STATUS_TABLE,
  type ContactMessage,
  type ProjectRow,
  type ProjectStatus,
  type SiteStatus,
} from "@/lib/portfolio";

// =====================================================================
// HALAMAN ADMIN — kelola proyek, status portofolio, dan pesan kontak.
// Login memakai Supabase Auth; hak akses dijaga RLS di database
// (lihat supabase/admin-setup.sql), bukan sandi di kode.
// Gaya: class .ad-* di app/globals.css.
// =====================================================================

type Tab = "pesan" | "proyek" | "status";

const SUBJECTS: Record<string, string> = {
  Project: "Project / Kerjasama",
  Job: "Tawaran Pekerjaan",
  Other: "Lainnya",
};
const STATUS_PRESETS = ["Terbuka untuk proyek", "Terbuka untuk magang", "Sedang sibuk", "Tidak menerima proyek"];

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

// Pesan error yang bisa dipahami
function explain(error: PostgrestError | Error | null | undefined) {
  if (!error) return "";
  const msg = error.message || String(error);
  if ("code" in error && (error.code === "42P01" || error.code === "PGRST205" || error.code === "PGRST202"))
    return "Tabel belum dibuat. Jalankan file supabase/admin-setup.sql di Supabase → SQL Editor.";
  if (/does not exist|schema cache/i.test(msg))
    return "Tabel belum dibuat. Jalankan file supabase/admin-setup.sql di Supabase → SQL Editor.";
  if (/row-level security|permission denied/i.test(msg)) return "Akses ditolak. Pastikan akun ini sudah terdaftar sebagai admin.";
  return msg;
}

function Spinner({ size = 16 }: { size?: number }) {
  return <LoaderCircle size={size} className="ad-spin" aria-hidden />;
}

// =====================================================================
// HALAMAN UTAMA
// =====================================================================
export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<"cek" | "admin" | "bukan" | "belum-setup">("cek");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) {
      setRole("cek");
      return;
    }
    let alive = true;
    supabase.rpc("is_admin").then(({ data, error }) => {
      if (!alive) return;
      if (error) setRole("belum-setup");
      else setRole(data ? "admin" : "bukan");
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  if (!ready || (session && role === "cek")) {
    return (
      <div className="ad-center">
        <Spinner size={28} />
      </div>
    );
  }

  if (!session) return <LoginView />;

  if (role !== "admin") {
    return (
      <div className="ad-center">
        <div className="ad-card ad-login">
          <Lock size={28} className="ad-accent" />
          <h1 className="ad-h1">{role === "bukan" ? "Bukan akun admin" : "Database belum disiapkan"}</h1>
          <p className="ad-muted">
            {role === "bukan"
              ? "Akun ini berhasil masuk, tetapi belum terdaftar sebagai admin. Tambahkan lewat bagian 6 di supabase/admin-setup.sql."
              : "Fungsi admin belum ada di Supabase. Jalankan file supabase/admin-setup.sql di Supabase → SQL Editor, lalu muat ulang halaman ini."}
          </p>
          <button className="ad-btn ad-btn-ghost" onClick={() => supabase.auth.signOut()}>
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </div>
    );
  }

  return <Dashboard email={session.user.email ?? ""} />;
}

// =====================================================================
// LOGIN
// =====================================================================
function LoginView() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(/invalid/i.test(error.message) ? "Email atau password salah." : error.message);
  };

  return (
    <div className="ad-center">
      <form onSubmit={submit} className="ad-card ad-login">
        <span className="ad-logo">
          <Lock size={22} />
        </span>
        <h1 className="ad-h1">Admin Portofolio</h1>
        <p className="ad-muted">Masuk untuk mengelola proyek, status, dan pesan.</p>
        <label className="ad-field">
          <span className="ad-label">Email</span>
          <input
            className="ad-input"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="ad-field">
          <span className="ad-label">Password</span>
          <input
            className="ad-input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="ad-alert ad-alert-error">{error}</p>}
        <button className="ad-btn ad-btn-primary ad-btn-block" disabled={busy}>
          {busy ? <Spinner /> : <Lock size={16} />} Masuk
        </button>
        <Link href="/" className="ad-link-muted">
          ← Kembali ke situs
        </Link>
      </form>
    </div>
  );
}

// =====================================================================
// DASHBOARD
// =====================================================================
function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("pesan");
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [msgError, setMsgError] = useState("");

  const loadMessages = useCallback(async () => {
    const { data, error } = await supabase.from(MESSAGES_TABLE).select("*").order("created_at", { ascending: false });
    if (error) {
      setMsgError(explain(error));
      setMessages([]);
    } else {
      setMsgError("");
      setMessages(data as ContactMessage[]);
    }
  }, []);

  useEffect(() => {
    loadMessages();
    // Pesan baru langsung muncul tanpa muat ulang (butuh Realtime aktif untuk tabel ini)
    const channel = supabase
      .channel("admin-contact-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: MESSAGES_TABLE }, (payload) => {
        const m = payload.new as ContactMessage;
        setMessages((prev) => (prev && !prev.some((x) => x.id === m.id) ? [m, ...prev] : prev));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadMessages]);

  const unread = messages?.filter((m) => !m.is_read).length ?? 0;

  const tabs: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "pesan", label: "Pesan", icon: <Inbox size={16} />, count: unread || undefined },
    { id: "proyek", label: "Proyek", icon: <FolderKanban size={16} /> },
    { id: "status", label: "Status", icon: <Radio size={16} /> },
  ];

  return (
    <div className="ad-shell">
      <header className="ad-top">
        <div>
          <span className="ad-eyebrow">Arel&apos;s Portofolio</span>
          <h1 className="ad-title">Admin</h1>
          <p className="ad-muted ad-small">Masuk sebagai {email}</p>
        </div>
        <div className="ad-top-actions">
          <Link href="/" className="ad-btn ad-btn-ghost">
            <ExternalLink size={16} /> Lihat situs
          </Link>
          <Link href="/arel-secret-creator" className="ad-btn ad-btn-ghost">
            <FileText size={16} /> Editor Laprak
          </Link>
          <button className="ad-btn ad-btn-ghost" onClick={() => supabase.auth.signOut()}>
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </header>

      <nav className="ad-tabs" role="tablist" aria-label="Menu admin">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`ad-tab${tab === t.id ? " is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon} {t.label}
            {t.count ? <span className="ad-count">{t.count}</span> : null}
          </button>
        ))}
      </nav>

      {tab === "pesan" && (
        <MessagesPanel messages={messages} setMessages={setMessages} error={msgError} reload={loadMessages} />
      )}
      {tab === "proyek" && <ProjectsPanel />}
      {tab === "status" && <StatusPanel />}
    </div>
  );
}

// =====================================================================
// PESAN KONTAK
// =====================================================================
function MessagesPanel({
  messages,
  setMessages,
  error,
  reload,
}: {
  messages: ContactMessage[] | null;
  setMessages: React.Dispatch<React.SetStateAction<ContactMessage[] | null>>;
  error: string;
  reload: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<"semua" | "baru">("semua");
  const [openId, setOpenId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState("");

  const shown = useMemo(
    () => (messages ?? []).filter((m) => (filter === "baru" ? !m.is_read : true)),
    [messages, filter],
  );

  const patch = (id: string, changes: Partial<ContactMessage>) =>
    setMessages((prev) => prev?.map((m) => (m.id === id ? { ...m, ...changes } : m)) ?? prev);

  const setRead = async (m: ContactMessage, is_read: boolean) => {
    patch(m.id, { is_read });
    const { error } = await supabase.from(MESSAGES_TABLE).update({ is_read }).eq("id", m.id);
    if (error) {
      patch(m.id, { is_read: !is_read });
      setActionError(explain(error));
    }
  };

  const open = (m: ContactMessage) => {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    if (next && !m.is_read) setRead(m, true);
  };

  const remove = async (m: ContactMessage) => {
    if (!window.confirm(`Hapus pesan dari ${m.name}? Pesan yang dihapus tidak bisa dikembalikan.`)) return;
    const { error } = await supabase.from(MESSAGES_TABLE).delete().eq("id", m.id);
    if (error) return setActionError(explain(error));
    setMessages((prev) => prev?.filter((x) => x.id !== m.id) ?? prev);
  };

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <section className="ad-card">
      <div className="ad-section-head">
        <div>
          <h2 className="ad-h2">Pesan masuk</h2>
          <p className="ad-muted ad-small">Dikirim pengunjung lewat form di halaman Kontak.</p>
        </div>
        <div className="ad-row-actions">
          <div className="ad-seg" role="group" aria-label="Saring pesan">
            <button className={filter === "semua" ? "is-active" : ""} onClick={() => setFilter("semua")}>
              Semua
            </button>
            <button className={filter === "baru" ? "is-active" : ""} onClick={() => setFilter("baru")}>
              Belum dibaca
            </button>
          </div>
          <button className="ad-btn ad-btn-ghost ad-btn-icon" onClick={refresh} title="Muat ulang" aria-label="Muat ulang">
            {refreshing ? <Spinner /> : <RefreshCw size={16} />}
          </button>
        </div>
      </div>

      {(error || actionError) && <p className="ad-alert ad-alert-error">{error || actionError}</p>}

      {messages === null ? (
        <div className="ad-empty">
          <Spinner size={22} />
        </div>
      ) : shown.length === 0 ? (
        <div className="ad-empty">
          <Inbox size={28} />
          <p>{filter === "baru" ? "Semua pesan sudah dibaca." : "Belum ada pesan."}</p>
        </div>
      ) : (
        <ul className="ad-list">
          {shown.map((m) => {
            const isOpen = openId === m.id;
            return (
              <li key={m.id} className={`ad-msg${m.is_read ? "" : " is-unread"}${isOpen ? " is-open" : ""}`}>
                <button className="ad-msg-head" onClick={() => open(m)} aria-expanded={isOpen}>
                  <span className="ad-msg-dot" aria-label={m.is_read ? "Sudah dibaca" : "Belum dibaca"} />
                  <span className="ad-msg-main">
                    <span className="ad-msg-top">
                      <strong>{m.name}</strong>
                      {m.subject && <span className="ad-badge">{SUBJECTS[m.subject] ?? m.subject}</span>}
                    </span>
                    <span className="ad-msg-preview">{m.message}</span>
                  </span>
                  <span className="ad-msg-date">{fmtDate(m.created_at)}</span>
                </button>
                {isOpen && (
                  <div className="ad-msg-body">
                    <p className="ad-msg-from">
                      <Mail size={14} /> {m.email}
                    </p>
                    <p className="ad-msg-text">{m.message}</p>
                    <div className="ad-row-actions">
                      <a
                        className="ad-btn ad-btn-primary"
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${SUBJECTS[m.subject] ?? "Pesan dari portofolio"}`)}`}
                      >
                        <Reply size={16} /> Balas lewat email
                      </a>
                      <button className="ad-btn ad-btn-ghost" onClick={() => setRead(m, !m.is_read)}>
                        {m.is_read ? <Mail size={16} /> : <MailOpen size={16} />}
                        {m.is_read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}
                      </button>
                      <button className="ad-btn ad-btn-danger" onClick={() => remove(m)}>
                        <Trash size={16} /> Hapus
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// =====================================================================
// PROYEK
// =====================================================================
interface ProjectDraft {
  id?: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  href: string;
  status: ProjectStatus;
  visible: boolean;
}

const EMPTY_DRAFT: ProjectDraft = {
  title: "",
  category: "",
  description: "",
  image_url: "",
  href: "",
  status: "selesai",
  visible: true,
};

function ProjectsPanel() {
  const [rows, setRows] = useState<ProjectRow[] | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<ProjectDraft | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from(PROJECTS_TABLE)
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) {
      setError(explain(error));
      setRows([]);
    } else {
      setError("");
      setRows(data as ProjectRow[]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleVisible = async (r: ProjectRow) => {
    const { error } = await supabase.from(PROJECTS_TABLE).update({ visible: !r.visible }).eq("id", r.id);
    if (error) return setError(explain(error));
    setRows((prev) => prev?.map((x) => (x.id === r.id ? { ...x, visible: !r.visible } : x)) ?? prev);
  };

  // Tukar urutan dengan proyek di atas/bawahnya
  const move = async (index: number, dir: -1 | 1) => {
    if (!rows) return;
    const a = rows[index];
    const b = rows[index + dir];
    if (!a || !b) return;
    const next = [...rows];
    next[index] = b;
    next[index + dir] = a;
    // nomor urut dibuat rapi 1..n supaya tukar posisi selalu bekerja
    const renumbered = next.map((r, i) => ({ ...r, sort_order: i + 1 }));
    setRows(renumbered);
    const changed = renumbered.filter((r, i) => r.sort_order !== next[i].sort_order || r.id === a.id || r.id === b.id);
    const results = await Promise.all(
      changed.map((r) => supabase.from(PROJECTS_TABLE).update({ sort_order: r.sort_order }).eq("id", r.id)),
    );
    const failed = results.find((x) => x.error);
    if (failed?.error) {
      setError(explain(failed.error));
      load();
    }
  };

  const remove = async (r: ProjectRow) => {
    if (!window.confirm(`Hapus proyek "${r.title}" dari situs? Ini tidak bisa dibatalkan.`)) return;
    const { error } = await supabase.from(PROJECTS_TABLE).delete().eq("id", r.id);
    if (error) return setError(explain(error));
    setRows((prev) => prev?.filter((x) => x.id !== r.id) ?? prev);
  };

  const nextOrder = (rows ?? []).reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;

  return (
    <section className="ad-card">
      <div className="ad-section-head">
        <div>
          <h2 className="ad-h2">Proyek</h2>
          <p className="ad-muted ad-small">Tampil di halaman Proyek, sesuai urutan di bawah.</p>
        </div>
        {!draft && (
          <button className="ad-btn ad-btn-primary" onClick={() => setDraft({ ...EMPTY_DRAFT })}>
            <Plus size={16} /> Tambah proyek
          </button>
        )}
      </div>

      {error && <p className="ad-alert ad-alert-error">{error}</p>}

      {draft && (
        <ProjectForm
          draft={draft}
          nextOrder={nextOrder}
          onCancel={() => setDraft(null)}
          onSaved={() => {
            setDraft(null);
            load();
          }}
        />
      )}

      {rows === null ? (
        <div className="ad-empty">
          <Spinner size={22} />
        </div>
      ) : rows.length === 0 && !error ? (
        <div className="ad-empty">
          <FolderKanban size={28} />
          <p>Belum ada proyek. Klik “Tambah proyek”.</p>
        </div>
      ) : (
        <ul className="ad-list">
          {rows.map((r, i) => (
            <li key={r.id} className={`ad-project${r.visible ? "" : " is-hidden"}`}>
              <div className="ad-thumb">{r.image_url ? <img src={r.image_url} alt="" /> : <FolderKanban size={20} />}</div>
              <div className="ad-project-main">
                <div className="ad-msg-top">
                  <strong>{r.title}</strong>
                  <span className={`ad-badge${r.status === "proses" ? " is-progress" : " is-done"}`}>
                    {r.status === "proses" ? "Sedang dikerjakan" : "Selesai"}
                  </span>
                  {!r.visible && <span className="ad-badge">Disembunyikan</span>}
                </div>
                <span className="ad-muted ad-small">{r.category || "—"}</span>
              </div>
              <div className="ad-row-actions ad-project-actions">
                <button className="ad-btn ad-btn-ghost ad-btn-icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naikkan">
                  <ArrowUp size={16} />
                </button>
                <button
                  className="ad-btn ad-btn-ghost ad-btn-icon"
                  onClick={() => move(i, 1)}
                  disabled={i === rows.length - 1}
                  aria-label="Turunkan"
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  className="ad-btn ad-btn-ghost ad-btn-icon"
                  onClick={() => toggleVisible(r)}
                  aria-label={r.visible ? "Sembunyikan" : "Tampilkan"}
                  title={r.visible ? "Sembunyikan dari situs" : "Tampilkan di situs"}
                >
                  {r.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button
                  className="ad-btn ad-btn-ghost ad-btn-icon"
                  onClick={() => setDraft({ ...r })}
                  aria-label="Ubah"
                  title="Ubah"
                >
                  <Pencil size={16} />
                </button>
                <button className="ad-btn ad-btn-danger ad-btn-icon" onClick={() => remove(r)} aria-label="Hapus" title="Hapus">
                  <Trash size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ProjectForm({
  draft,
  nextOrder,
  onCancel,
  onSaved,
}: {
  draft: ProjectDraft;
  nextOrder: number;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<ProjectDraft>(draft);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof ProjectDraft>(k: K, v: ProjectDraft[K]) => setForm((f) => ({ ...f, [k]: v }));

  const upload = async (file: File) => {
    if (!file.type.startsWith("image/")) return setError("File harus berupa gambar.");
    if (file.size > 5 * 1024 * 1024) return setError("Ukuran gambar maksimal 5 MB.");
    setUploading(true);
    setError("");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from(PROJECT_BUCKET).upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setError(`Gagal mengunggah: ${explain(error)}`);
    set("image_url", supabase.storage.from(PROJECT_BUCKET).getPublicUrl(path).data.publicUrl);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Judul wajib diisi.");
    if (form.href && !/^(https?:\/\/|\/)/.test(form.href.trim()))
      return setError("Link harus diawali https:// atau / (untuk halaman di situs ini).");
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      href: form.href.trim(),
      status: form.status,
      visible: form.visible,
    };
    const { error } = form.id
      ? await supabase.from(PROJECTS_TABLE).update(payload).eq("id", form.id)
      : await supabase.from(PROJECTS_TABLE).insert({ ...payload, sort_order: nextOrder });
    setSaving(false);
    if (error) return setError(explain(error));
    onSaved();
  };

  return (
    <form className="ad-form" onSubmit={save}>
      <div className="ad-form-head">
        <h3 className="ad-h3">{form.id ? "Ubah proyek" : "Proyek baru"}</h3>
        <button type="button" className="ad-btn ad-btn-ghost ad-btn-icon" onClick={onCancel} aria-label="Tutup">
          <X size={16} />
        </button>
      </div>

      <div className="ad-form-grid">
        <div className="ad-form-col">
          <label className="ad-field">
            <span className="ad-label">Judul *</span>
            <input className="ad-input" value={form.title} maxLength={120} onChange={(e) => set("title", e.target.value)} required />
          </label>
          <label className="ad-field">
            <span className="ad-label">Kategori</span>
            <input
              className="ad-input"
              value={form.category}
              maxLength={120}
              placeholder="mis. UI/UX · Web App"
              onChange={(e) => set("category", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Deskripsi singkat</span>
            <textarea
              className="ad-input"
              rows={3}
              maxLength={600}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Link proyek</span>
            <input
              className="ad-input"
              value={form.href}
              placeholder="https://…"
              onChange={(e) => set("href", e.target.value)}
            />
          </label>
          <div className="ad-form-inline">
            <label className="ad-field">
              <span className="ad-label">Status</span>
              <select
                className="ad-input"
                value={form.status}
                onChange={(e) => set("status", e.target.value as ProjectStatus)}
              >
                <option value="selesai">Selesai</option>
                <option value="proses">Sedang dikerjakan</option>
              </select>
            </label>
            <label className="ad-check">
              <input type="checkbox" checked={form.visible} onChange={(e) => set("visible", e.target.checked)} />
              Tampilkan di situs
            </label>
          </div>
        </div>

        <div className="ad-form-col">
          <span className="ad-label">Gambar</span>
          <div className="ad-preview">
            {form.image_url ? <img src={form.image_url} alt="Pratinjau gambar proyek" /> : <span>Belum ada gambar</span>}
          </div>
          <label className="ad-btn ad-btn-ghost ad-upload">
            {uploading ? <Spinner /> : <Upload size={16} />}
            {uploading ? "Mengunggah…" : "Unggah gambar"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">atau URL gambar</span>
            <input
              className="ad-input"
              value={form.image_url}
              placeholder="https://… atau /images/…"
              onChange={(e) => set("image_url", e.target.value)}
            />
          </label>
        </div>
      </div>

      {error && <p className="ad-alert ad-alert-error">{error}</p>}

      <div className="ad-row-actions">
        <button className="ad-btn ad-btn-primary" disabled={saving || uploading}>
          {saving && <Spinner />} {form.id ? "Simpan perubahan" : "Tambahkan proyek"}
        </button>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  );
}

// =====================================================================
// STATUS PORTOFOLIO
// =====================================================================
function StatusPanel() {
  const [status, setStatus] = useState<SiteStatus | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    supabase
      .from(STATUS_TABLE)
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(explain(error));
        setStatus((data as SiteStatus) ?? { available: true, label: STATUS_PRESETS[0], note: "" });
      });
  }, []);

  const set = <K extends keyof SiteStatus>(k: K, v: SiteStatus[K]) => {
    setSaved(false);
    setStatus((s) => (s ? { ...s, [k]: v } : s));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!status) return;
    if (!status.label.trim()) return setError("Teks status wajib diisi.");
    setSaving(true);
    setError("");
    const updated_at = new Date().toISOString();
    const { error } = await supabase
      .from(STATUS_TABLE)
      .update({ available: status.available, label: status.label.trim(), note: status.note.trim(), updated_at })
      .eq("id", 1);
    setSaving(false);
    if (error) return setError(explain(error));
    setStatus({ ...status, updated_at });
    setSaved(true);
  };

  return (
    <section className="ad-card">
      <div className="ad-section-head">
        <div>
          <h2 className="ad-h2">Status portofolio</h2>
          <p className="ad-muted ad-small">Tampil sebagai badge di kartu profil halaman About.</p>
        </div>
      </div>

      {error && <p className="ad-alert ad-alert-error">{error}</p>}

      {!status ? (
        <div className="ad-empty">
          <Spinner size={22} />
        </div>
      ) : (
        <form className="ad-status-form" onSubmit={save}>
          <div className="ad-seg ad-seg-lg" role="group" aria-label="Ketersediaan">
            <button
              type="button"
              className={status.available ? "is-active" : ""}
              onClick={() => {
                set("available", true);
                if (!status.available && status.label === "Sedang sibuk") set("label", STATUS_PRESETS[0]);
              }}
            >
              Tersedia
            </button>
            <button
              type="button"
              className={!status.available ? "is-active is-busy" : ""}
              onClick={() => {
                set("available", false);
                if (status.available && STATUS_PRESETS.slice(0, 2).includes(status.label)) set("label", "Sedang sibuk");
              }}
            >
              Sibuk
            </button>
          </div>

          <label className="ad-field">
            <span className="ad-label">Teks status</span>
            <input className="ad-input" value={status.label} maxLength={60} onChange={(e) => set("label", e.target.value)} />
          </label>
          <div className="ad-chips">
            {STATUS_PRESETS.map((p) => (
              <button type="button" key={p} className="ad-chip" onClick={() => set("label", p)}>
                {p}
              </button>
            ))}
          </div>
          <label className="ad-field">
            <span className="ad-label">Catatan (muncul saat badge disentuh kursor)</span>
            <input
              className="ad-input"
              value={status.note}
              maxLength={200}
              placeholder="mis. Bisa mulai bulan Januari"
              onChange={(e) => set("note", e.target.value)}
            />
          </label>

          <div className="ad-status-preview">
            <span className="ad-label">Pratinjau</span>
            <span className={`ab-status${status.available ? "" : " is-busy"}`} title={status.note || undefined}>
              <span className="ab-status-dot" aria-hidden />
              {status.label || "…"}
            </span>
          </div>

          <div className="ad-row-actions">
            <button className="ad-btn ad-btn-primary" disabled={saving}>
              {saving && <Spinner />} Simpan status
            </button>
            {saved && <span className="ad-ok">Tersimpan ✓</span>}
            {status.updated_at && !saved && (
              <span className="ad-muted ad-small">Terakhir diubah {fmtDate(status.updated_at)}</span>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
