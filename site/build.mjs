/*
 * 一覧サイトを site/dist に作る。使い方: node site/build.mjs
 * 依存パッケージはない
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { components, defaults, esc, highlight, switchOnOff } from "./components.js";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "../src");
const dist = join(here, "dist");

/* ---- 動きの値を tokens.css から読む ---- */

const tokens = readFileSync(join(src, "tokens.css"), "utf8");
const token = (name) => {
  const found = tokens.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!found) throw new Error(`tokens.css に ${name} がありません`);
  return found[1].replace(/\s+/g, " ");
};
const duration = ([name, times]) => Math.round(parseFloat(token(`--lav-duration-${name}`)) * times);

/* 速度曲線を、0〜1の点の並びにする */
const curve = (ease) => {
  const numbers = ease.match(/-?[\d.]+/g).map(Number);
  if (ease.startsWith("linear(")) return numbers.map((y, i) => [i / (numbers.length - 1), y]);
  const [x1, y1, x2, y2] = numbers;
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  return Array.from({ length: 29 }, (_, i) => [at(x1, x2, i / 28), at(y1, y2, i / 28)]);
};

/* ---- 状態の見本用CSS ---- */

/*
 * ホバーや押下は、スクリプトから起こせない。src の :hover などのルールを .is-hover などに写し、
 * アニメーションの再生に使う。値は src のままなので、部品とずれない
 */
const pseudo = { hover: "hover", active: "active", "focus-visible": "focus", open: "open" };
const pseudoPattern = /:(hover|active|focus-visible|open)(?![\w-])/g;

const splitTop = (text, separator) => {
  const parts = [""];
  let depth = 0;
  for (const c of text) {
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (c === separator && depth === 0) parts.push("");
    else parts[parts.length - 1] += c;
  }
  return parts.map((part) => part.trim());
};

const blocks = (css) => {
  const found = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{" && depth++ === 0) open = i;
    if (css[i] === "}" && --depth === 0) {
      found.push([css.slice(start, open).trim(), css.slice(open + 1, i)]);
      start = i + 1;
    }
  }
  return found;
};

const stateRules = (css) =>
  blocks(css)
    .flatMap(([head, body]) => {
      if (head === "@media (hover: hover)") return stateRules(body);
      if (head.startsWith("@")) return [];
      const selectors = splitTop(head, ",").filter((s) => s.match(pseudoPattern) && !/:not\([^)]*:(hover|active)/.test(s));
      if (!selectors.length) return [];
      return `${selectors.map((s) => s.replace(pseudoPattern, (_, name) => `.is-${pseudo[name]}`)).join(",\n")} {${body}}`;
    })
    .join("\n");

const statesCss = () => {
  const files = readdirSync(join(src, "components")).filter((name) => name.endsWith(".css"));
  const rules = files.map((name) => stateRules(readFileSync(join(src, "components", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  const slow = ["fast", "base", "slow"].map((name) => `  --lav-duration-${name}: ${duration([name, 5])}ms;`).join("\n");
  return `/* build.mjs が src から作ったファイル */\n.is-slow {\n${slow}\n}\n${rules.filter(Boolean).join("\n")}\n`;
};

/* ---- ページの部品 ---- */

const arrow = (d = "M5 12h14M13 6l6 6-6 6") =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentcolor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const logo = `<svg width="36" height="36" viewBox="0 0 512 512" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#6d3fd9"/><path d="M96 96V416H400" stroke="#fff" stroke-width="64"/><path d="M96 416L256 96L416 416" stroke="#c6b1fc" stroke-width="50"/><path d="M256 96L336 256L416 96" stroke="#fff" stroke-width="64"/></svg>`;

const labelled = (id, label, on = false) => `<div class="labelled"><label for="${id}">${label}</label>${switchOnOff({ id, on })}</div>`;
const copyButton = (type = "outline") =>
  `<button class="dads-button" type="button" data-type="${type}" data-size="sm" data-copy><span aria-live="polite">コピー</span></button>`;
const codeBox = (code, html = highlight(code)) =>
  `<div class="code"><pre tabindex="0" role="region" aria-label="コード"><code>${html}</code></pre>${copyButton()}</div>`;

/* @view-transition は、CSSファイルの読み込みを待つと間に合わないことがあるので、HTMLに直接書く */
const page = ({ title, description, id, body, scripts = "" }) => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script>try { const theme = localStorage.getItem("lav-theme"); if (theme) document.documentElement.dataset.theme = theme; } catch {}</script>
<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="src/fonts.css">
<link rel="stylesheet" href="src/lav.css">
<link rel="stylesheet" href="states.css">
<link rel="stylesheet" href="site.css">
${["switch-on-off", "switch-mode", "textarea-counter", "combobox-select", "tab", "tab-aria", "tab-motion", "scroll-shadow", "menu-list", "dialog-motion", "page-navigation-motion", "progress-indicator", "calendar", "calendar-motion", "date-picker", "date-picker-motion", "file-upload", "file-upload-motion"].map((name) => `<script type="module" src="src/components/${name}.js"></script>`).join("\n")}
<script type="module" src="site.js"></script>
</head>
<body data-page="${id}">
<a class="skip" href="#main">本文へ移動</a>
<header class="wrap bar">
<a class="logo" href="index.html">${logo}lav</a>
<nav aria-label="サイト"><a href="${id === "index" ? "#start" : "index.html"}">${id === "index" ? "使い方" : "一覧"}</a><a href="https://github.com/lav-dd/lav-css">GitHub</a></nav>
${labelled("dark", "ダーク")}
</header>
${body}
<footer class="wrap foot"><p>個人制作です。デジタル庁の公式プロジェクトではありません。</p><p>MIT License　© 2026 tommykey0925</p></footer>
${scripts}</body>
</html>
`;

/* ---- 一覧 ---- */

const tile = (c, i) => `<section class="tile ${c.span ?? ""}" style="--i: ${i}; view-transition-name: tile-${c.id}" data-tile="${c.id}" data-cat="${c.cat}" data-words="${esc(`${c.name} ${c.cls} ${c.words ?? ""}`.toLowerCase())}">
<div class="demo">
${c.tile()}
</div>
<div class="name"><h2><a href="${c.id}.html">${c.name}</a></h2><code>${c.short ?? c.cls}</code><a class="go" href="${c.id}.html" tabindex="-1" aria-hidden="true">${arrow()}</a></div>
</section>`;

const start = `<link rel="stylesheet" href="src/fonts.css">
<link rel="stylesheet" href="src/lav.css">

<button class="dads-button" type="button"
  data-type="solid-fill" data-size="md">保存する</button>`;

const index = page({
  title: "lav コンポーネント一覧",
  description: "デジタル庁デザインシステム（DADS）とクラス名が同じ、紫色のデザインシステム「lav」のコンポーネント一覧。",
  id: "index",
  body: `<main id="main" class="wrap">
<div class="lead">
<div><h1>コンポーネント</h1><p>デジタル庁デザインシステム（DADS）とクラス名が同じ、紫色のデザインシステムです。</p></div>
<div class="search dads-input-text">${arrow("M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l4 4")}<input id="q" class="dads-input-text__input" type="search" data-size="lg" aria-label="コンポーネントを検索" placeholder="名前・クラス名で検索" autocomplete="off"></div>
</div>
<div class="tools">
<fieldset class="cats"><legend class="dads-u-visually-hidden">種類で絞り込む</legend>${["すべて", "操作", "選択", "入力", "表示"].map((cat, i) => `<label><input type="radio" name="cat" value="${i ? cat : ""}"${i ? "" : " checked"}><span>${cat}</span></label>`).join("")}</fieldset>
${labelled("auto", "自動再生")}
</div>
<div class="grid">
${components.map(tile).join("\n")}
</div>
<p class="none" role="status"></p>
${components.flatMap((c) => c.outside?.() ?? []).join("\n")}
</main>
<section id="start" class="start"><div class="wrap">
<div><h2>使い方</h2><p>srcフォルダーを自分のプロジェクトに置いて、2つのCSSを読み込みます。HTMLは、DADSのHTML版と同じクラス名と属性で書きます。対応済みのコンポーネントなら、DADS用に書いたHTMLもそのまま使えます。</p></div>
${codeBox(start)}
</div></section>`,
});

/* ---- 部品のページ ---- */

const control = (c) => {
  const id = `c-${c.name}`;
  if (c.kind === "switch") return `<div class="row"><label for="${id}">${c.label}</label>${switchOnOff({ id, on: c.value, extra: ` data-control="${c.name}"` })}</div>`;
  if (c.kind === "text")
    return `<div class="dads-form-control-label" data-size="sm"><label class="dads-form-control-label__label" for="${id}">${c.label}</label><div class="dads-form-control-label__field"><span class="dads-input-text"><input id="${id}" class="dads-input-text__input" type="text" data-size="md" maxlength="24" autocomplete="off" value="${esc(c.value)}" data-control="${c.name}"></span></div></div>`;
  if (c.kind === "select")
    return `<div class="dads-form-control-label" data-size="sm"><label class="dads-form-control-label__label" for="${id}">${c.label}</label><div class="dads-form-control-label__field"><span class="dads-select"><span class="dads-select__control"><select id="${id}" class="dads-select__select" data-size="md" autocomplete="off" data-control="${c.name}">${c.options.map((o) => `<option${o === c.value ? " selected" : ""}>${o}</option>`).join("")}</select><svg class="dads-select__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/></svg></span></span></div></div>`;
  return `<fieldset class="seg" style="--n: ${c.options.length}"><legend>${c.label}</legend><div>${c.options.map(([value, label], i) => `<label style="--i: ${i}"><input type="radio" name="${id}" value="${value}" autocomplete="off"${value === c.value ? " checked" : ""} data-control="${c.name}"><span>${label}</span></label>`).join("")}<i></i></div></fieldset>`;
};

const motionCard = (c, m, i) => {
  const ease = token(`--lav-ease-${m.ease}`);
  const path = curve(ease).map(([x, y]) => `${(8 + x * 264).toFixed(1)} ${(104 - y * 70).toFixed(1)}`).join("L");
  const ms = duration(m.dur);
  return `<li class="motion" data-play="${m.play}" data-on="${esc(m.on ?? "")}" data-ms="${ms}" data-ease="${ease}">
<div class="motion-head"><h3>${m.name}</h3><b>${ms}ms</b></div>
<div class="sample" inert>
${c.render({ ...defaults(c), ...m.state }, `m${i}-`)}
</div>
<svg class="curve" viewBox="0 0 280 120" aria-hidden="true"><path class="guide" d="M8 34H272M8 104H272"/><path class="line" d="M${path}"/><g><circle cx="8" cy="104" r="8"/></g></svg>
<p>${m.note}</p>
<button class="dads-button" type="button" data-type="outline" data-size="sm">再生<span class="dads-u-visually-hidden">（${m.name}）</span></button>
</li>`;
};

const example = (e) => `<li class="example${e.wide ? " wide" : ""}">
<h3>${e.title}</h3>
${e.html ? `<div class="sample">\n${e.html}\n</div>\n` : ""}${e.note ? `<p class="note">${e.note}</p>\n` : ""}<details><summary>コード</summary>${codeBox((e.code ?? e.html) + (e.script ? `\n\n<script type="module">\n${e.script.replace(/^(?=.)/gm, "  ")}\n</script>` : ""))}</details>
</li>`;

const attribute = ([name, values, note]) =>
  `<tr><th scope="row"><code>${esc(name)}</code></th><td>${values.length ? `<div>${values.map((v) => `<code>${esc(v)}</code>`).join("")}</div>` : '<span class="dads-u-visually-hidden">なし</span>'}</td><td>${esc(note)}</td></tr>`;

const near = (c, label, d) => (c ? `<a href="${c.id}.html">${label === "前" ? arrow(d) : ""}<span><small>${label}</small>${c.name}</span>${label === "次" ? arrow(d) : ""}</a>` : "<span></span>");

const componentPage = (c, i) => {
  const state = defaults(c);
  const html = c.render(state);
  return page({
    title: `${c.name} | lav`,
    description: `${c.name}（${c.cls}）。${c.lead}`,
    id: c.id,
    scripts: c.examples.filter((e) => e.script).map((e) => `<script type="module">\n${e.script}\n</script>\n`).join(""),
    body: `<main id="main" class="wrap">
<div class="title"><h1>${c.name}</h1><code>${c.cls}</code><p>${c.lead}</p></div>
<div class="cols">
<div class="stage" style="view-transition-name: tile-${c.id}">
<div class="plate"><div class="sample">
${html}
</div></div>
${codeBox(html)}
</div>
<form class="panel" aria-label="見本の設定">
${c.controls.map(control).join("\n")}
</form>
</div>
${
  c.motion.length
    ? `<section class="sec"><div class="sec-head"><div><h2>アニメーション</h2><p>カードを押すと再生します。</p></div>${labelled("slow", "スロー再生")}</div>
<ul class="motions">
${c.motion.map((m, n) => motionCard(c, m, n)).join("\n")}
</ul>
<p class="note">OSの「視差効果を減らす」がオンの環境では再生しません。</p></section>`
    : ""
}
<section class="sec"><h2>使用例</h2>
<ul class="examples">
${c.examples.map(example).join("\n")}
</ul></section>
<section class="sec"><h2>属性とクラス</h2>
<table class="attrs"><thead><tr><th scope="col">名前</th><th scope="col">値</th><th scope="col">説明</th></tr></thead><tbody>
${c.attrs.map(attribute).join("\n")}
</tbody></table></section>
${
  c.scripts
    ? `<section class="sec"><h2>JavaScript</h2>
<p>${c.scriptNote ?? "動かすには、CSSのほかに次のファイルを読み込みます。"}</p>
<div class="wide-code">${codeBox(c.scripts.map((name) => `<script type="module" src="src/components/${name}"></script>`).join("\n"))}</div></section>`
    : ""
}
<nav class="near" aria-label="前後のコンポーネント">${near(components[i - 1], "前", "M19 12H5M11 6l-6 6 6 6")}${near(components[i + 1], "次")}</nav>
</main>`,
  });
};

/* ---- 書き出す ---- */

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(src, join(dist, "src"), { recursive: true });
for (const name of ["images", "site.css", "site.js", "components.js", "favicon.svg", "favicon.ico", "apple-touch-icon.png"])
  cpSync(join(here, name), join(dist, name), { recursive: true });
writeFileSync(join(dist, "states.css"), statesCss());
writeFileSync(join(dist, "index.html"), index);
components.forEach((c, i) => writeFileSync(join(dist, `${c.id}.html`), componentPage(c, i)));
console.log(`site/dist に ${components.length + 1} ページを書き出しました`);
