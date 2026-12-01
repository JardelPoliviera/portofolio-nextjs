// Compile Tailwind CSS v4 secara lokal menjadi CSS biasa.
//
// Kenapa: server Hostinger punya GLIBC versi lama, sehingga binary native
// Tailwind v4 (@tailwindcss/oxide, lightningcss) tidak bisa jalan di sana.
// Akibatnya CSS di production tidak diproses dan tata letak rusak.
// Solusinya: hasil compile (app/tailwind.generated.css) di-commit ke git,
// jadi build di Hostinger cukup memakai CSS biasa tanpa Tailwind.
//
// Pemakaian:
//   node scripts/build-css.mjs          -> compile sekali
//   node scripts/build-css.mjs --watch  -> compile ulang saat file berubah + jalankan `next dev`

import { readFile, writeFile, access } from "node:fs/promises";
import { watch } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const input = path.join(root, "app", "globals.css");
const output = path.join(root, "app", "tailwind.generated.css");
const watchMode = process.argv.includes("--watch");

async function compile() {
  const { default: postcss } = await import("postcss");
  const { default: tailwind } = await import("@tailwindcss/postcss");
  const css = await readFile(input, "utf8");
  const result = await postcss([tailwind({ base: root })]).process(css, {
    from: input,
    to: output,
  });
  const header =
    "/* FILE INI DIBUAT OTOMATIS oleh scripts/build-css.mjs dari app/globals.css. Jangan diedit manual. */\n";
  await writeFile(output, header + result.css);
  console.log(`[css] ${path.relative(root, output)} diperbarui`);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

if (!watchMode) {
  try {
    await compile();
  } catch (err) {
    // Di Hostinger Tailwind native gagal dimuat; pakai file yang sudah di-commit.
    if (await exists(output)) {
      console.warn(`[css] Gagal compile Tailwind (${err.message.split("\n")[0]}).`);
      console.warn("[css] Memakai app/tailwind.generated.css yang sudah ada.");
    } else {
      console.error(err);
      process.exit(1);
    }
  }
} else {
  await compile();

  let timer;
  const schedule = (file) => {
    if (file && file.includes("tailwind.generated.css")) return;
    clearTimeout(timer);
    timer = setTimeout(() => compile().catch((e) => console.error("[css]", e.message)), 150);
  };
  for (const dir of ["app", "components", "lib"]) {
    if (await exists(path.join(root, dir))) {
      watch(path.join(root, dir), { recursive: true }, (_e, file) => schedule(file));
    }
  }

  const next = spawn("npx", ["next", "dev"], { stdio: "inherit", shell: true });
  next.on("exit", (code) => process.exit(code ?? 0));
}
