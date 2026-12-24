/*
 * src を1ファイルずつにまとめて、dist に書き出す。追加のパッケージは要らない
 * node build.mjs          dist を作り直す
 * node build.mjs --check  dist が src と合っているかだけを確かめる
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, "src");
const read = (path) => readFileSync(join(src, path), "utf8");

const banner = `/*! lav-css | MIT License | https://github.com/lav-dd/lav-css
 * デジタル庁デザインシステムのコード（MIT License、Copyright (c) 2025 デジタル庁）を含む
 * 書き出したファイル。直すときは src を直して node build.mjs を実行する
 */
`;

function assertComplete(entry, extension) {
  const listed = new Set([...read(entry).matchAll(/"\.\/components\/([^"]+)"/g)].map((m) => m[1]));
  const missing = readdirSync(join(src, "components")).filter(
    (name) => name.endsWith(extension) && !listed.has(name),
  );
  if (missing.length) throw new Error(`src/${entry} に ${missing.join("、")} がありません`);
}

function bundleCss() {
  assertComplete("lav.css", ".css");
  return read("lav.css").replace(/@import "\.\/([^"]+)";/g, (_, path) => read(path).trim());
}

/** ファイルごとに関数で包み、中の名前がほかのファイルとぶつからないようにする */
function bundleJs() {
  assertComplete("lav.js", ".js");
  const entry = read("lav.js");
  const parts = [...entry.matchAll(/^import "\.\/([^"]+)";$/gm)].map(([, path]) => {
    const names = [];
    const code = read(path).replace(
      /^export ((?:async )?(?:class|function) )(\w+)/gm,
      (_, kind, name) => {
        names.push(name);
        return kind + name;
      },
    );
    if (/^(import|export)\b/m.test(code)) throw new Error(`src/${path} をまとめられません`);
    const start = names.length ? `const { ${names.join(", ")} } = (() => {` : "(() => {";
    const end = names.length ? `return { ${names.join(", ")} };\n})();` : "})();";
    return `${start}\n${code.trim()}\n${end}`;
  });
  const names = [...entry.matchAll(/^export \{ ([^}]+) \} from/gm)].map((m) => m[1]);
  return `${parts.join("\n\n")}\n\nexport { ${names.join(", ")} };\n`;
}

const files = { "lav.css": banner + bundleCss(), "lav.js": banner + bundleJs() };

if (process.argv.includes("--check")) {
  const isOld = (name) => {
    try {
      return readFileSync(join(root, "dist", name), "utf8") !== files[name];
    } catch {
      return true;
    }
  };
  const old = Object.keys(files).filter(isOld);
  if (old.length) {
    console.error(`dist/${old.join("、dist/")} が古くなっています。node build.mjs を実行してください`);
    process.exit(1);
  }
  console.log("dist は src と合っています");
} else {
  mkdirSync(join(root, "dist"), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, "dist", name), text);
  console.log(`dist に ${Object.keys(files).join("、")} を書き出しました`);
}
