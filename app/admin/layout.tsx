import type { Metadata } from "next";

// Halaman admin tidak perlu muncul di mesin pencari
export const metadata: Metadata = {
  title: "Admin | Jardel Poliviera",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
