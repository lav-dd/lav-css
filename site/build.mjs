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

/* 左の目次と一覧は、種類ごとにこの順で並べる */
const cats = ["操作", "選択", "入力", "表示"].map((name) => ({ name, items: components.filter((c) => c.cat === name) }));
const ordered = cats.flatMap((cat) => cat.items);

const sideLink = (href, name, on) => `<li><a href="${href}"${on ? ' aria-current="page"' : ""}>${name}</a></li>`;
const sideNav = (id) => `<nav id="side" class="side" aria-label="サイト"><div>
<ul>${sideLink("start.html", "使い方", id === "start")}${sideLink("index.html", "コンポーネント一覧", id === "index")}<li class="small-only"><a href="https://github.com/lav-dd/lav-css">GitHub</a></li></ul>
${cats.map((cat) => `<h2>${cat.name}</h2>\n<ul>${cat.items.map((c) => sideLink(`${c.id}.html`, c.name, id === c.id)).join("")}</ul>`).join("\n")}
</div></nav>`;

/* @view-transition は、CSSファイルの読み込みを待つと間に合わないことがあるので、HTMLに直接書く */
const page = ({ title, description, id, body, toc = "", scripts = "" }) => `<!DOCTYPE html>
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
${["switch-on-off", "switch-mode", "textarea-counter", "combobox-select", "tab", "tab-aria", "tab-motion", "scroll-shadow", "menu-list", "dialog-motion", "page-navigation-motion", "progress-indicator", "calendar", "calendar-motion", "date-picker", "date-picker-motion", "file-upload", "file-upload-motion", "mega-menu", "mega-menu-motion", "toc-motion", "carousel", "carousel-motion", "menu-list-box", "language-selector", "menu-list-box-motion"].map((name) => `<script type="module" src="src/components/${name}.js"></script>`).join("\n")}
<script type="module" src="site.js"></script>
</head>
<body data-page="${id}">
<a class="skip" href="#main">本文へ移動</a>
<header class="bar"><div class="wrap">
<a class="logo" href="index.html">${logo}lav</a>
<a class="repo" href="https://github.com/lav-dd/lav-css">GitHub</a>
${labelled("dark", "ダーク")}
<button class="dads-button menu" type="button" data-type="outline" data-size="sm" aria-expanded="false" aria-controls="side">メニュー</button>
</div></header>
<div class="wrap layout">
${sideNav(id)}
<main id="main">
${body}
</main>
${toc}
</div>
<footer class="wrap foot"><p>個人制作です。デジタル庁の公式プロジェクトではありません。</p><p>MIT License　© 2026 tommykey0925</p></footer>
${scripts}</body>
</html>
`;

/* ---- 一覧 ---- */

const tile = (c) => `<section class="tile" data-tile="${c.id}" data-words="${esc(`${c.name} ${c.cls} ${c.words ?? ""}`.toLowerCase())}">
<div class="name"><h3><a href="${c.id}.html">${c.name}</a></h3><code>${c.short ?? c.cls}</code><p>${c.lead}</p></div>
<div class="demo" style="view-transition-name: tile-${c.id}">
${c.tile()}
</div>
</section>`;

const index = page({
  title: "lav コンポーネント一覧",
  description: "デジタル庁デザインシステム（DADS）とクラス名が同じ、紫色のデザインシステム「lav」のコンポーネント一覧。",
  id: "index",
  body: `<div class="title"><h1>コンポーネント</h1><p>デジタル庁デザインシステム（DADS）とクラス名が同じ、紫色のデザインシステムです。</p></div>
<div class="tools">
<div class="search dads-input-text">${arrow("M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l4 4")}<input id="q" class="dads-input-text__input" type="search" data-size="md" aria-label="コンポーネントを検索" placeholder="名前・クラス名で検索" autocomplete="off"></div>
${labelled("auto", "自動再生")}
</div>
<div class="list">
${cats.map((cat) => `<section class="group">\n<h2>${cat.name}</h2>\n${cat.items.map(tile).join("\n")}\n</section>`).join("\n")}
</div>
<p class="none" role="status"></p>
${components.flatMap((c) => c.outside?.() ?? []).join("\n")}`,
});

/* ---- 使い方 ---- */

/* 使い方と部品のページで使う、区画とその目次 */
const tocNav = (sections) => `<nav class="toc" aria-label="このページの内容"><h2>このページの内容</h2>
<ul>${sections.map((s) => `<li><a href="#${s.id}">${s.name}</a></li>`).join("")}</ul></nav>`;
const section = (s) => `<section class="sec" id="${s.id}"><h2>${s.name}</h2>\n${s.body}</section>`;

const cdn = "https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main";
const steps = [
  {
    id: "html",
    name: "HTMLで読み込む",
    body: `<p>次の3行を head に書きます。lav.js は、カルーセルやタブなど、スクリプトが要るコンポーネントを使うときだけ読み込みます。</p>
${codeBox(`<link rel="stylesheet" href="${cdn}/src/fonts.css">
<link rel="stylesheet" href="${cdn}/dist/lav.css">
<script type="module" src="${cdn}/dist/lav.js"></script>`)}
<p>@main は最新版を指すので、更新で見た目が変わることがあります。公開するサイトでは、@main の代わりに<a class="dads-link" href="https://github.com/lav-dd/lav-css/commits/main">コミットの番号</a>を書いて固定してください。</p>`,
  },
  {
    id: "npm",
    name: "npmで入れる",
    body: `<p>npmには公開していないので、GitHubから入れます。</p>
${codeBox("npm install github:lav-dd/lav-css")}
${codeBox(`import "lav-css/fonts.css";
import "lav-css/lav.css";
import "lav-css/lav.js";`)}
<p>lav.js はブラウザでしか動きません。Next.jsでは import "lav-css/lav.js" の代わりに、次のクライアントコンポーネントを作って layout.js に置きます。</p>
${codeBox(`"use client";
import { useEffect } from "react";

export default function LavScript() {
  useEffect(() => {
    import("lav-css/lav.js");
  }, []);
  return null;
}`)}`,
  },
  {
    id: "write",
    name: "コンポーネントを書く",
    body: `<p>DADSのHTML版と同じクラス名と属性で書きます。DADS用に書いたHTMLも、そのまま使えます。</p>
${codeBox(`<button class="dads-button" type="button"
  data-type="solid-fill" data-size="md">保存する</button>`)}
<p>それぞれのコードは、<a class="dads-link" href="index.html">コンポーネント一覧</a>の各ページからコピーできます。</p>`,
  },
  {
    id: "page",
    name: "ページの背景と文字色",
    body: `<p>ページ全体の色と書体は、使う側のCSSで指定します。</p>
${codeBox(`body {
  background: var(--lav-color-bg);
  color: var(--lav-color-text);
  font-family: var(--font-family-sans);
}`)}`,
  },
  {
    id: "theme",
    name: "ライトとダーク",
    body: `<p>指定がなければOSの設定に従います。固定するときは html タグの data-theme に light か dark を書きます。ほかの要素に付けると、ViteやNext.jsでビルドしたときに効かなくなります。</p>
${codeBox('<html data-theme="light">')}`,
  },
  {
    id: "browsers",
    name: "対応ブラウザ",
    body: `<p>light-dark() と popover を使っているので、2024年5月以降のブラウザが必要です。</p>
<p>モーダルダイアログとドロワーを開くボタンは command 属性を使っていて、Chrome 135、Safari 26.2、Firefox 144から動きます。それより古いブラウザでも開くには、JavaScriptで showModal() を呼びます。</p>`,
  },
];

const start = page({
  title: "使い方 | lav",
  description: "lavのCSSとJavaScriptを読み込む方法。",
  id: "start",
  toc: tocNav(steps),
  body: `<div class="title"><h1>使い方</h1><p>CSSを読み込んで、DADSと同じクラス名でHTMLを書きます。</p></div>
${steps.map(section).join("\n")}`,
});

/* ---- 部品のページ ---- */

const control = (c) => {
  const id = `c-${c.name}`;
  if (c.kind === "switch") return `<div class="row"><label for="${id}">${c.label}</label>${switchOnOff({ id, on: c.value, extra: ` data-control="${c.name}"` })}</div>`;
  if (c.kind === "text")
    return `<div class="dads-form-control-label" data-size="sm"><label class="dads-form-control-label__label" for="${id}">${c.label}</label><div class="dads-form-control-label__field"><span class="dads-input-text"><input id="${id}" class="dads-input-text__input" type="text" data-size="md" maxlength="24" autocomplete="off" value="${esc(c.value)}" data-control="${c.name}"></span></div></div>`;
  if (c.kind === "select")
    return `<div class="dads-form-control-label" data-size="sm"><label class="dads-form-control-label__label" for="${id}">${c.label}</label><div class="dads-form-control-label__field"><span class="dads-select"><span class="dads-select__control"><select id="${id}" class="dads-select__select" data-size="md" autocomplete="off" data-control="${c.name}">${c.options.map(([value, label]) => `<option value="${value}"${value === c.value ? " selected" : ""}>${label}</option>`).join("")}</select><svg class="dads-select__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/></svg></span></span></div></div>`;
  return `<fieldset class="seg" style="--n: ${c.options.length}"><legend>${c.label}</legend><div>${c.options.map(([value, label], i) => `<label style="--i: ${i}"><input type="radio" name="${id}" value="${value}" autocomplete="off"${value === c.value ? " checked" : ""} data-control="${c.name}"><span>${label}</span></label>`).join("")}<i></i></div></fieldset>`;
};

const motionCard = (c, m, i) => {
  const ease = token(`--lav-ease-${m.ease}`);
  const path = curve(ease).map(([x, y]) => `${(8 + x * 264).toFixed(1)} ${(104 - y * 70).toFixed(1)}`).join("L");
  const ms = duration(m.dur);
  return `<li class="motion" data-play="${m.play}" data-on="${esc(m.on ?? "")}" data-ms="${ms}" data-ease="${ease}">
<div class="motion-text"><h3>${m.name}</h3><p>${m.note}</p>
<div class="motion-time"><svg class="curve" viewBox="0 0 280 120" aria-hidden="true"><path class="guide" d="M8 34H272M8 104H272"/><path class="line" d="M${path}"/><g><circle cx="8" cy="104" r="9"/></g></svg><span>${ms}ms</span></div>
<button class="dads-button" type="button" data-type="outline" data-size="sm">再生<span class="dads-u-visually-hidden">（${m.name}）</span></button></div>
<div class="sample" inert>
${c.render({ ...defaults(c), ...m.state }, `m${i}-`)}
</div>
</li>`;
};

const example = (e) => `<li class="example">
<h3>${e.title}</h3>
${e.note ? `<p class="note">${e.note}</p>\n` : ""}${e.html ? `<div class="sample">\n${e.html}\n</div>\n` : ""}<details><summary>コード</summary>${codeBox((e.code ?? e.html) + (e.script ? `\n\n<script type="module">\n${e.script.replace(/^(?=.)/gm, "  ")}\n</script>` : ""))}</details>
</li>`;

const attribute = ([name, values, note]) =>
  `<tr><th scope="row"><code>${esc(name)}</code></th><td>${values.length ? `<div>${values.map((v) => `<code>${esc(v)}</code>`).join("")}</div>` : '<span class="dads-u-visually-hidden">なし</span>'}</td><td>${esc(note)}</td></tr>`;

const near = (c, label, d) => (c ? `<a href="${c.id}.html">${label === "前" ? arrow(d) : ""}<span><small>${label}</small>${c.name}</span>${label === "次" ? arrow(d) : ""}</a>` : "<span></span>");

const componentPage = (c, i) => {
  const html = c.render(defaults(c));
  const sections = [
    c.motion.length && {
      id: "motion",
      name: "アニメーション",
      body: `<div class="sec-head"><p>OSの「視差効果を減らす」がオンの環境では再生しません。</p>${labelled("slow", "スロー再生")}</div>
<ul class="motions">
${c.motion.map((m, n) => motionCard(c, m, n)).join("\n")}
</ul>`,
    },
    c.examples.length && { id: "examples", name: "使用例", body: `<ul class="examples">\n${c.examples.map(example).join("\n")}\n</ul>` },
    {
      id: "attrs",
      name: "属性とクラス",
      body: `<table class="attrs"><thead><tr><th scope="col">名前</th><th scope="col">値</th><th scope="col">説明</th></tr></thead><tbody>
${c.attrs.map(attribute).join("\n")}
</tbody></table>`,
    },
    c.scripts && {
      id: "js",
      name: "JavaScript",
      body: `<p><a class="dads-link" href="start.html">lav.js</a> を読み込んでいれば、追加で読み込むものはありません。1ファイルずつ読み込むときは、次のファイルを使います。</p>
${c.scriptNote ? `<p>${c.scriptNote}</p>\n` : ""}${codeBox(c.scripts.map((name) => `<script type="module" src="src/components/${name}"></script>`).join("\n"))}`,
    },
  ].filter(Boolean);
  return page({
    title: `${c.name} | lav`,
    description: `${c.name}（${c.cls}）。${c.lead}`,
    id: c.id,
    scripts: c.examples.filter((e) => e.script).map((e) => `<script type="module">\n${e.script}\n</script>\n`).join(""),
    toc: tocNav(sections),
    body: `<div class="title"><h1>${c.name}</h1><code>${c.cls}</code><p>${c.lead}</p></div>
<div class="stage">
<div class="plate" style="view-transition-name: tile-${c.id}"><div class="sample">
${html}
</div></div>
<form class="panel" aria-label="見本の設定">
${c.controls.map(control).join("\n")}
</form>
${codeBox(html)}
</div>
${sections.map(section).join("\n")}
<nav class="near" aria-label="前後のコンポーネント">${near(ordered[i - 1], "前", "M19 12H5M11 6l-6 6 6 6")}${near(ordered[i + 1], "次")}</nav>`,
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
writeFileSync(join(dist, "start.html"), start);
ordered.forEach((c, i) => writeFileSync(join(dist, `${c.id}.html`), componentPage(c, i)));
console.log(`site/dist に ${components.length + 2} ページを書き出しました`);
