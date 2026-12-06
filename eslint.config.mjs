import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

// eslint-config-next@15 masih memakai format config lama (eslintrc),
// jadi dibungkus FlatCompat agar bisa dipakai di ESLint 9 (flat config).
const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "public/**", "app/tailwind.generated.css"],
  },
];

export default eslintConfig;
