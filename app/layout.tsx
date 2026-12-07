import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Inter } from "next/font/google";
import Script from "next/script";
// @ts-ignore Next.js handles global stylesheet imports at build time.
import "./tailwind.generated.css";
import { SpotifyFooter } from "@/components/ui/spotify-footer";

const inter = Inter({ subsets: ["latin"] });
// Font judul hero Home (dipakai lewat variabel CSS di .xr-headline / .xr-hidden)
const heroDisplay = Bricolage_Grotesque({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-hero" });
const heroSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-hero-serif" });

export const metadata: Metadata = {
  title: "Jardel Poliviera | Portofolio",
  description: "Portofolio Mahasiswa Informatika",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className={`${inter.className} ${heroDisplay.variable} ${heroSerif.variable}`}>
        {children}
        <SpotifyFooter />

        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
