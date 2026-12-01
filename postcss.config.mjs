// Tailwind TIDAK dijalankan lewat PostCSS saat `next build`, karena binary
// native Tailwind v4 tidak bisa jalan di Hostinger (GLIBC lama).
// CSS Tailwind di-compile lokal oleh scripts/build-css.mjs menjadi
// app/tailwind.generated.css (file itu yang di-import di app/layout.tsx).
const config = {
  plugins: {},
};

export default config;
