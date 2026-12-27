/*
 * 一覧サイトに載せる部品のデータ。build.mjs とブラウザの両方で読み込む
 *
 * render(設定, idの頭) が返すHTMLを、見本とコードの両方に使う
 * motion の dur は [--lav-duration- の名前, 倍率]、ease は --lav-ease- の名前。数値は build.mjs が tokens.css から読む
 */

export const esc = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* コードに色を付ける */
export const highlight = (code) =>
  code.replace(/(<\/?[a-z][\w-]*)|([\w:-]+)=("[^"]*")|[<>&]/g, (all, tag, name, value) => {
    if (tag) return `<b>${esc(tag)}</b>`;
    if (name) return `${name}=<i>${esc(value)}</i>`;
    return esc(all);
  });

const indent = (text, n) => text.trim().replace(/\n/g, `\n${" ".repeat(n)}`);
const when = (on, text) => (on ? text : "");

const sizes = ["lg", "md", "sm"];
const states = [["", "通常"], ["error", "エラー"], ["readonly", "編集不可"], ["disabled", "無効"]];
const stateAttr = (state) =>
  ({ error: ' aria-invalid="true"', readonly: " readonly", disabled: " disabled" })[state] ?? "";

const newTabIcon = (cls) => `<svg class="${cls}" width="16" height="16" viewBox="0 0 48 48" role="img" aria-label="新規タブで開きます">
  <path d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z" fill="currentcolor"/>
</svg>`;
const plusIcon = (cls, size = 24) => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
  <path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>
</svg>`;
const checkIcon = (cls) => `<svg class="${cls}" width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
  <path d="m10.6 16.6-4.3-4.3L7.7 11l2.9 2.9 5.7-5.6 1.3 1.4z"/>
</svg>`;
const menuIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" role="img" aria-label="メニュー">
  <circle cx="12" cy="4.5" r="1.5"/>
  <circle cx="12" cy="12" r="1.5"/>
  <circle cx="12" cy="19.5" r="1.5"/>
</svg>`;
const sprig = `<svg width="64" height="64" viewBox="0 0 64 64" fill="#fff" aria-hidden="true">
  <path d="M31 62V30h2v32zM32 4q5 5 0 11-5-6 0-11zM23 13q7 1 8 8-7-1-8-8zM41 13q-1 7-8 8 1-7 8-8zM21 24q8 1 10 9-8-1-10-9zM43 24q-2 8-10 9 2-8 10-9zM22 36q7 1 9 8-7-1-9-8zM42 36q-2 7-9 8 2-7 9-8z"/>
</svg>`;

/* ラベル付きの入力欄 */
const field = ({ id, label, labelId = "", size = "md", mark = "", support = "", direction = "", control }) => `<div class="dads-form-control-label" data-size="${size}"${when(direction, ` data-direction="${direction}"`)}>
  <label${when(labelId, ` id="${labelId}"`)} class="dads-form-control-label__label" for="${id}">
    ${label}${when(mark, `\n    ${mark}`)}
  </label>${when(support, `\n  <p id="${id}-support" class="dads-form-control-label__support-text">${support}</p>`)}
  <div class="dads-form-control-label__field">
    ${indent(control, 4)}
  </div>
</div>`;
const required = '<span class="dads-form-control-label__requirement" data-required="true">※必須</span>';
const optional = '<span class="dads-form-control-label__requirement">任意</span>';
const locked = '<span class="dads-form-control-label__status">編集不可</span>';

/* 選択肢のグループ */
const group = ({ id, label, size = "md", mark = "", support = "", error = "", items }) => `<fieldset class="dads-form-control-label" data-size="${size}"${when(support || error, ` aria-describedby="${[error && `${id}-error`, support && `${id}-support`].filter(Boolean).join(" ")}"`)}>
  <legend class="dads-form-control-label__legend">
    <span class="dads-form-control-label__label">
      ${label}${when(mark, `\n      ${mark}`)}
    </span>
  </legend>${when(support, `\n  <p id="${id}-support" class="dads-form-control-label__support-text">${support}</p>`)}
  <div class="dads-form-control-label__field">
    ${indent(items.join("\n"), 4)}${when(error, `\n    <p id="${id}-error" class="dads-form-control-label__error-text">${error}</p>`)}
  </div>
</fieldset>`;

const textInput = ({ id, size = "md", state = "", value = "", type = "text", extra = "", error = "" }) => `<span class="dads-input-text">
  <input id="${id}" class="dads-input-text__input" type="${type}" data-size="${size}"${when(value, ` value="${esc(value)}"`)}${extra}${stateAttr(state)}${when(error, ` aria-describedby="${id}-error"`)}>${when(error, `\n  <span id="${id}-error" class="dads-input-text__error-text">${error}</span>`)}
</span>`;

const textarea = ({ id, state = "", max = 0, value = "", error = "" }) => `<span class="dads-textarea">
  <textarea id="${id}" class="dads-textarea__textarea" rows="4" cols="32"${stateAttr(state)}${when(error, ` aria-describedby="${id}-error"`)}>${esc(value)}</textarea>${when(max, `\n  <dads-textarea-counter class="dads-textarea__counter" for="${id}" max="${max}"></dads-textarea-counter>`)}${when(error, `\n  <span id="${id}-error" class="dads-textarea__error-text">${error}</span>`)}
</span>`;

const select = ({ id, size = "md", state = "", options, error = "", extra = "" }) => `<span class="dads-select">
  <span class="dads-select__control">
    <select id="${id}" class="dads-select__select" data-size="${size}"${extra}${stateAttr(state)}${when(error, ` aria-describedby="${id}-error"`)}>
      ${indent(options.map((o) => `<option>${o}</option>`).join("\n"), 6)}
    </select>
    <svg class="dads-select__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/>
    </svg>
  </span>${when(error, `\n  <span id="${id}-error" class="dads-select__error-text">${error}</span>`)}
</span>`;
const prefectures = ["東京都", "大阪府", "福岡県"];

/* kind: checkbox / radio */
const choice = (kind, { label, size = "md", on = false, error = false, off = false, extra = "" }) => `<label class="dads-${kind}" data-size="${size}">
  <span class="dads-${kind}__${kind}">
    <input class="dads-${kind}__input" type="${kind}"${extra}${when(on, " checked")}${when(error, ' aria-invalid="true"')}${when(off, " disabled")}>
  </span>
  <span class="dads-${kind}__label">${esc(label)}</span>
</label>`;
const checkbox = (o) => choice("checkbox", o);
const radio = (name, o) => choice("radio", { ...o, extra: ` name="${name}"` });

export const switchOnOff = ({ id, on = false, off = false, extra = "" }) => `<dads-switch-on-off class="dads-switch-on-off">
  <button id="${id}" class="dads-switch-on-off__button" type="button" role="switch" aria-checked="${on}"${extra}${when(off, " disabled")} data-js-toggle>
    <svg class="dads-switch-on-off__track" viewBox="0 0 56 36" width="56" height="36" aria-hidden="true">
      <rect class="dads-switch-on-off__rail" x="1" y="1" width="54" height="34" rx="17" stroke-width="2"/>
      <g class="dads-switch-on-off__thumb">
        <circle cx="18" cy="18" r="12" fill="currentcolor"/>
        <path class="dads-switch-on-off__icon" d="M16.4 22.3l-4.1-4.1 1.2-1.3 2.9 2.9 6-6.1 1.3 1.2z"/>
      </g>
    </svg>
  </button>
</dads-switch-on-off>`;
const modeOption = (label, on, off) => `<button class="dads-switch-mode__option" type="button" role="switch" aria-checked="${on}"${when(off, " disabled")} data-js-option>
  <span class="dads-switch-mode__label">${label}</span>
</button>`;
const switchMode = ({ labels = ["リスト", "地図"], second = false, off = false }) => `<dads-switch-mode class="dads-switch-mode">
  ${indent(modeOption(labels[0], !second, off), 2)}
  <svg class="dads-switch-mode__control" viewBox="0 0 60 28" width="60" height="28" aria-hidden="true">
    <rect class="dads-switch-mode__rail" x="7" y="7" width="46" height="14" rx="7" stroke-width="2"/>
    <circle class="dads-switch-mode__thumb" cx="14" cy="14" r="13" stroke-width="2"/>
  </svg>
  ${indent(modeOption(labels[1], second, off), 2)}
</dads-switch-mode>`;

const info = '<circle cx="12" cy="12" r="10" fill="currentcolor"/>\n<circle cx="12" cy="8" r="1" fill="Canvas"/>\n<path d="M11 11h2v6h-2z" fill="Canvas"/>';
const bannerTypes = {
  success: ["成功", '<circle cx="12" cy="12" r="10" fill="currentcolor"/>\n<path d="m17.6 9.6-7 7-4.3-4.3L7.7 11l2.9 2.9 5.7-5.6 1.3 1.4Z" fill="Canvas"/>', "変更を保存しました", "プロフィールに反映されています。"],
  error: ["エラー", '<path d="M8.25 21 3 15.75v-7.5L8.25 3h7.5L21 8.25v7.5L15.75 21h-7.5Z" fill="currentcolor"/>\n<path d="m12 13.4-2.85 2.85-1.4-1.4L10.6 12 7.75 9.15l1.4-1.4L12 10.6l2.85-2.85 1.4 1.4L13.4 12l2.85 2.85-1.4 1.4L12 13.4Z" fill="Canvas"/>', "保存できませんでした", "通信状況を確認して、もう一度保存してください。"],
  warning: ["警告", '<path d="M1 21 12 2l11 19H1Z" fill="currentcolor"/>\n<path d="M13 15h-2v-5h2v5Z" fill="Canvas"/>\n<circle cx="12" cy="17" r="1" fill="Canvas"/>', "パスワードの期限が近づいています", "12月31日までに変更してください。"],
  "info-1": ["インフォメーション", info, "新しいバージョンがあります", "再読み込みすると更新されます。"],
  "info-2": ["インフォメーション", info, "1月5日にメンテナンスを行います", "午前2時から4時まで利用できません。"],
};
const banner = ({ id, type = "success", style = "standard", close = true, actions = false, body = true }) => {
  const [alt, icon, title, text] = bannerTypes[type];
  return `<div class="dads-notification-banner" data-style="${style}" data-type="${type}">
  <h2 class="dads-notification-banner__heading">
    <svg class="dads-notification-banner__icon" width="24" height="24" viewBox="0 0 24 24" role="img" aria-label="${alt}">
      ${indent(icon, 6)}
    </svg>
    <span class="dads-notification-banner__heading-text">${title}</span>
  </h2>${when(close, `
  <button class="dads-notification-banner__close" type="button" aria-labelledby="${id}-close">
    <svg class="dads-notification-banner__close-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6.4 18.6-1-1 5.5-5.6-5.6-5.6 1.1-1 5.6 5.5 5.6-5.6 1 1.1L13 12l5.6 5.6-1 1L12 13l-5.6 5.6Z" fill="currentcolor"/>
    </svg>
    <span id="${id}-close" class="dads-notification-banner__close-label">閉じる</span>
  </button>`)}${when(body, `
  <div class="dads-notification-banner__body">
    <p>${text}</p>
  </div>`)}${when(actions, `
  <div class="dads-notification-banner__actions">
    <button class="dads-button" type="button" data-size="md" data-type="outline">あとで</button>
    <button class="dads-button" type="button" data-size="md" data-type="solid-fill">確認する</button>
  </div>`)}
</div>`;
};

const chip = (style, color, text, icon = "") =>
  `<span class="dads-chip-label" data-style="${style}" data-color="${color}">${when(icon, `\n  ${indent(icon, 2)}\n  `)}${esc(text)}${when(icon, "\n")}</span>`;
const chipColors = ["gray", "blue", "light-blue", "cyan", "green", "lime", "yellow", "orange", "red", "magenta", "purple"];

const heading = ({ size, chip: mark, rule, shoulder, text, icon }) => {
  const tag = shoulder ? "hgroup" : "div";
  return `<${tag} class="dads-heading" data-size="${size}"${when(mark, " data-chip")}${when(rule, ` data-rule="${rule}"`)}>${when(shoulder, '\n  <p class="dads-heading__shoulder">2026年12月</p>')}
  <h2 class="dads-heading__heading">${when(icon, `
    <span class="dads-heading__icon">
      ${indent(plusIcon("dads-heading__icon-svg"), 6)}
    </span>
    `)}${esc(text)}${when(icon, "\n  ")}</h2>
</${tag}>`;
};

const photo = (cls, width = 352, height = 235) =>
  `<img${when(cls, ` class="${cls}"`)} src="images/lavender.svg" width="${width}" height="${height}" alt="ラベンダー畑">`;
const small = (type, label) => `<button class="dads-button" type="button" data-size="sm" data-type="${type}">${label}</button>`;
const cards = {
  1: () => `<a class="dads-card-example-1" href="#">
  <div class="dads-card-example-1__image">
    ${indent(sprig, 4)}
  </div>
  <div class="dads-card-example-1__main">
    <h2>富良野のラベンダー畑</h2>
    <p>北海道。7月が見頃です。</p>
  </div>
</a>`,
  2: () => `<div class="dads-card-example-2">
  <div class="dads-card-example-2__main">
    <div class="dads-card-example-2__main-header">
      <h2 class="dads-card-example-2__heading">富良野のラベンダー畑</h2>
      <div class="dads-card-example-2__function">
        <button type="button">
          ${indent(menuIcon, 10)}
        </button>
      </div>
    </div>
    <p class="dads-card-example-2__contents">北海道。7月が見頃です。駅から歩いて10分ほどで着きます。</p>
    <div class="dads-card-example-2__divider"></div>
    <div class="dads-card-example-2__links">
      <a class="dads-card-example-2__learn-more" href="#">詳しく見る</a>
    </div>
  </div>
  <div class="dads-card-example-2__image">
    ${photo("dads-card-example-2__image-img")}
  </div>
</div>`,
  3: () => `<div class="dads-card-example-3">
  <div class="dads-card-example-3__main">
    <div class="dads-card-example-3__main-header">
      <div class="dads-card-example-3__heading">
        <h2 class="dads-card-example-3__title">
          <a class="dads-link" href="#">ラベンダーの育て方</a>
        </h2>
        <span class="dads-card-example-3__label">園芸</span>
      </div>
      <img class="dads-card-example-3__avatar" src="images/avatar.svg" width="64" height="64" alt="著者のアイコン">
    </div>
    <div class="dads-card-example-3__contents">
      <p>水やりの回数と、剪定の時期をまとめました。</p>
    </div>
  </div>
  <div class="dads-card-example-3__sub">
    <div class="dads-card-example-3__contents">
      <p>${photo("", 304, 203)}</p>
    </div>
    <ul class="dads-card-example-3__actions">
      <li>${small("outline", "お気に入り")}</li>
    </ul>
  </div>
</div>`,
  4: () => `<div class="dads-card-example-4">
  <h2 class="dads-card-example-4__heading">富良野のラベンダー畑</h2>
  <div class="dads-card-example-4__function">
    <button type="button">
      ${indent(menuIcon, 6)}
    </button>
  </div>
  <div class="dads-card-example-4__contents">
    ${photo("", 415, 277)}
  </div>
  <ul class="dads-card-example-4__actions">
    <li>${small("outline", "地図")}</li>
    <li>${small("solid-fill", "詳しく見る")}</li>
  </ul>
</div>`,
  5: () => `<div class="dads-card-example-5">
  <a class="dads-card-example-5__link" href="#">
    <h2 class="dads-card-example-5__heading">
      ${photo("dads-card-example-5__image-img", 398, 265)}
      <span class="dads-card-example-5__image-label">
        <span class="dads-card-example-5__month">7月</span>
        <span class="dads-card-example-5__date">12<span class="dads-u-visually-hidden">日</span></span>
      </span>
      <span class="dads-card-example-5__label">イベント</span>
      <b class="dads-card-example-5__title">ラベンダーの摘み取り体験</b>
    </h2>
  </a>
  <div class="dads-card-example-5__sub">
    <div class="dads-card-example-5__contents">所要時間は40分です。道具は貸し出します。</div>
    <ul class="dads-card-example-5__actions">
      <li>${small("outline", "共有する")}</li>
      <li>${small("solid-fill", "申し込む")}</li>
    </ul>
  </div>
</div>`,
  6: (id) => `<div class="dads-card-example-6">
  <div class="dads-card-example-6__main">
    <h2 class="dads-card-example-6__heading">
      <label for="${id}course">摘み取り体験コース</label>
    </h2>
    <p class="dads-card-example-6__contents">所要時間は40分です。</p>
  </div>
  <div class="dads-card-example-6__image">
    <span class="dads-card-example-6__checkbox">
      <span class="dads-checkbox" data-size="sm">
        <span class="dads-checkbox__checkbox">
          <input id="${id}course" class="dads-checkbox__input" type="checkbox">
        </span>
      </span>
    </span>
    ${photo("dads-card-example-6__image-img")}
  </div>
</div>`,
};

const crumbIcon = `<svg class="dads-breadcrumb__separator-icon" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
  <path d="M4.5 11L4 10.5L8 6.5L4 2.5L4.5 2L9 6.5L4.5 11Z" fill="currentcolor"/>
</svg>`;
const homeIcon = `<svg class="dads-breadcrumb__link-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
  <path d="M3 13L3 6L8 2L13 6V13H9V9H7V13H3Z" fill="currentcolor"/>
</svg>`;
const breadcrumb = ({ id, pages, home = false, label = false }) => `<nav class="dads-breadcrumb" aria-labelledby="${id}-label">
  <span id="${id}-label" class="${label ? "dads-breadcrumb__label" : "dads-u-visually-hidden"}">現在位置</span>
  <p class="dads-breadcrumb__list">
    ${indent(
      pages
        .map((name, i) =>
          i === pages.length - 1
            ? `<span class="dads-breadcrumb__item" aria-current="page">${name}</span>`
            : `<span class="dads-breadcrumb__item">
  <a class="dads-breadcrumb__link" href="#">${home && i === 0 ? `\n    ${indent(homeIcon, 4)}\n    ${name}\n  ` : name}</a>
  <span class="dads-breadcrumb__separator">
    ${indent(crumbIcon, 4)}
  </span>
</span>`,
        )
        .join("\n"),
      4,
    )}
  </p>
</nav>`;

/* アコーディオンとディスクロージャーの「先頭に戻る」 */
const backLink = (cls, id, title) => `<a class="${cls}__back-link" href="#${id}">
  <svg class="${cls}__back-link-icon" width="24" height="24" fill="none" aria-hidden="true">
    <path d="M6 7V14.5C6 16.8 8.2 19 10.5 19C12.8 19 15 16.8 15 14.5V6M10.709 9.7L15 5.414L19.291 9.7" stroke="currentcolor" stroke-width="2"/>
  </svg>
  「${title}」の先頭に戻る
</a>`;
const detailsBody = (cls, { id, title, body, back }) => `<div class="${cls}__content">
    ${back ? `<div style="margin-bottom: 1lh">${body}</div>\n    ${indent(backLink(cls, id, title), 4)}` : body}
  </div>`;
const accordion = (s) => `<details class="dads-accordion"${when(s.open, " open")}>
  <summary${when(s.back, ` id="${s.id}"`)} class="dads-accordion__summary">
    <span class="dads-accordion__icon">
      <svg class="dads-accordion__icon-svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3.3 7.3L12 16L20.7 7.3" fill="none" stroke="currentcolor" stroke-width="2"/>
      </svg>
    </span>
    <h3>${s.title}</h3>
  </summary>
  ${detailsBody("dads-accordion", s)}
</details>`;
const disclosure = (s) => `<details class="dads-disclosure"${when(s.open, " open")}>
  <summary${when(s.back, ` id="${s.id}"`)} class="dads-disclosure__summary">
    <svg class="dads-disclosure__icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentcolor"/>
      <circle class="dads-disclosure__icon-circle" cx="12" cy="12" r="8" fill="currentcolor"/>
      <path class="dads-disclosure__icon-triangle" d="M17 10H7L12 15L17 10Z" fill="Canvas"/>
    </svg>
    ${s.title}
  </summary>
  ${detailsBody("dads-disclosure", s)}
</details>`;
const questions = [
  { title: "送料はいくらですか？", body: "全国一律500円です。5,000円以上の注文では無料になります。" },
  { title: "届くまで何日かかりますか？", body: "注文の翌日に発送し、2日から4日で届きます。" },
  { title: "返品できますか？", body: "届いてから14日以内なら返品できます。未使用のものに限ります。" },
];
const [question] = questions;
const reset = { title: "メールが届かないとき", body: "迷惑メールフォルダーを確認してください。見つからなければ、10分後にもう一度送ってください。" };

const notice = ({ style, color, title = "", label = "", body }) => `<div class="dads-notice-block" role="note" data-style="${style}" data-color="${color}">${when(title, `
  <div class="dads-notice-block__header">${when(label, `\n    ${chip("outlined", "purple", label)}\n    `)}${title}${when(label, "\n  ")}</div>`)}
  <div class="dads-notice-block__body">
    ${indent(body, 4)}
  </div>
</div>`;
const receipt = { title: "領収書の宛名", body: "<p>発行したあとは変更できません。注文を確定する前に確認してください。</p>" };

const fileIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentcolor" stroke-width="1.6" aria-hidden="true">
  <path d="M6 3h8l4 4v14H6zM13.5 3v4.5H18M9 12h6M9 16h6"/>
</svg>`;
const resource = ({ id, style = "frame", kind = "link", whole = true, action = false, off = false, on = false, title, label, support, sub }) => {
  const tag = kind === "link" && whole ? "a" : "div";
  const name = { link: whole ? title : `<a href="#">${title}</a>`, checkbox: `<label for="${id}">${title}</label>`, "": title }[kind];
  return `<div class="dads-resource-list" data-style="${style}"${when(kind === "checkbox" && whole, ' data-interaction="whole"')}>
  <${tag} class="dads-resource-list__body"${when(tag === "a", ' href="#"')}>${when(kind === "checkbox", `
    <label class="dads-checkbox" data-size="md">
      <span class="dads-checkbox__checkbox">
        <input id="${id}" class="dads-checkbox__input" type="checkbox"${when(on, " checked")}${when(off, " disabled")}>
      </span>
    </label>`)}
    ${indent(fileIcon, 4)}
    <div class="dads-resource-list__contents">
      <h3 class="dads-resource-list__title">${name}</h3>
      <div class="dads-resource-list__label">
        <p>${label}</p>
      </div>
      <div class="dads-resource-list__support">
        <p>${support}</p>
      </div>
    </div>
    <div class="dads-resource-list__sub">
      <p>${sub}</p>
    </div>
  </${tag}>${when(action, `
  <div class="dads-resource-list__action">
    <button class="dads-resource-list__action-button" type="button">
      ${indent(menuIcon, 6)}
    </button>
  </div>`)}
</div>`;
};
const files = [
  { title: "12月の請求書", label: "注文番号 1042", support: "12月20日に発行", sub: "240KB" },
  { title: "11月の領収書", label: "注文番号 0987", support: "11月30日に発行", sub: "180KB" },
];
const resources = (common) => `<ul style="display: grid; row-gap: 1rem; margin: 0; padding: 0; list-style: none">
${files.map((file, i) => `  <li>\n    ${indent(resource({ ...file, ...common, id: `${common.id}-${i + 1}`, on: i === 0 }), 4)}\n  </li>`).join("\n")}
</ul>`;

const areas = [
  ["北海道", "ほっかいどう", "北海道"], ["宮城県", "みやぎけん", "東北"], ["東京都", "とうきょうと", "関東"], ["神奈川県", "かながわけん", "関東"], ["新潟県", "にいがたけん", "中部"], ["愛知県", "あいちけん", "中部"],
  ["京都府", "きょうとふ", "近畿"], ["大阪府", "おおさかふ", "近畿"], ["広島県", "ひろしまけん", "中国"], ["福岡県", "ふくおかけん", "九州"], ["沖縄県", "おきなわけん", "九州"],
].map(([name, kana, area]) => `<option value="${name}" data-sort-key="${kana}" data-sub-label="${area}地方">${name}</option>`).join("\n");
const searchIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true"><path d="m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6 6 6 0 0 1-6-6Z"/></svg>`;
const sortIcon = `<svg class="dads-button__icon" width="24" height="24" viewBox="0 0 24 24" fill="none" role="img" aria-label="現在：なし"><path class="dads-combobox-select__sort-icon-none" d="M17 18.11L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM8 5.88L12.27 10L13 9.3L7.5 4L2 9.3L2.73 10L7 5.88V20H8V5.88Z"/><path class="dads-combobox-select__sort-icon-asc" d="M17 18.12L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM14 8.92L11.73 11L9 8.52V20H6V8.52L3.27 11L1 8.93L7.5 3L14 8.93Z"/><path class="dads-combobox-select__sort-icon-desc" d="M7 5.88L2.73 10L2 9.3L7.5 4L13 9.3L12.27 10L8 5.88V20H7V5.88ZM10 15.08L12.27 13L15 15.48V4H18V15.48L20.73 13L23 15.07L16.5 21L10 15.07Z"/></svg>`;
const combobox = ({ id, size = "md", multiple = false, tools = false, state = "", options = areas, extra = "" }) => `<dads-combobox-select class="dads-combobox-select" style="width: 20rem">
  <span class="dads-select" data-js-select>
    <span class="dads-select__control">
      <select id="${id}" class="dads-select__select" name="${id}" data-size="${size}"${extra}${when(multiple, " multiple")}${stateAttr(state)}${when(state === "error", ` aria-describedby="${id}-error"`)}>
        ${when(!multiple, `<option value="">選択してください</option>\n        `)}${indent(options, 8)}
      </select>
      <svg class="dads-select__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/>
      </svg>
    </span>
  </span>
  <button class="dads-combobox-select__trigger" type="button" data-size="${size}" data-js-trigger role="combobox" aria-haspopup="dialog" aria-expanded="false">
    <span class="dads-combobox-select__opener" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
        <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z"/>
      </svg>
    </span>
  </button>
  <div class="dads-combobox-select__picker" data-size="${size}" data-js-picker role="dialog" aria-label="選択" popover="auto">
    <span class="dads-u-visually-hidden" aria-live="polite" data-js-search-results-announcer></span>
    <div class="dads-combobox-select__search">
      <div class="dads-input-text">
        <span hidden data-js-search-label>検索</span>
        ${searchIcon}
        <input class="dads-input-text__input" type="text" data-size="${size}" data-js-search-input role="combobox" aria-expanded="true" aria-autocomplete="list" autocomplete="off">
      </div>
    </div>${when(tools, `
    <div class="dads-combobox-select__controls">
      <button class="dads-button" type="button" data-type="text" data-size="md" data-js-clear-button>選択解除</button>
      <button class="dads-button dads-combobox-select__sort-button" type="button" data-type="text" data-size="md" data-js-sort-button data-sort="none">
        ${sortIcon}
        並び替え
      </button>
      <label class="dads-checkbox dads-combobox-select__selection-filter" data-size="sm">
        <span class="dads-checkbox__checkbox">
          <input class="dads-checkbox__input" type="checkbox" data-js-selection-filter>
        </span>
        <span class="dads-checkbox__label">選択済みのみ表示</span>
      </label>
    </div>`)}
    <div class="dads-combobox-select__listbox" role="listbox" aria-label="候補" data-js-listbox></div>
  </div>
  <template data-js-option-template>
    <div class="dads-combobox-select__option" role="option">
      <span class="dads-combobox-select__option-text">
        <span class="dads-combobox-select__option-label" data-slot="label"></span>
        <span class="dads-combobox-select__option-sub-label" data-slot="subLabel"></span>
      </span>
      <span class="dads-combobox-select__check-state" data-slot="checkState"></span>
    </div>
  </template>
  <template data-js-option-check-template>
    <span class="dads-combobox-select__option-check">
      <svg width="20" height="20" viewBox="0 0 14 14" fill="currentcolor" aria-hidden="true">
        <path d="M5.6 11.2L12.65 4.15L11.25 2.75L5.6 8.4L2.75 5.55L1.35 6.95L5.6 11.2Z"/>
      </svg>
    </span>
  </template>
  <template data-js-group-child-icon-template>
    <svg class="dads-combobox-select__group-child-icon" width="12" height="26" viewBox="0 0 12 26" fill="none" stroke="currentcolor" stroke-width="1" aria-hidden="true">
      <path d="M1.5 0.5v14h10"/>
    </svg>
  </template>
</dads-combobox-select>${when(state === "error", `\n<span id="${id}-error" class="dads-combobox-select__error-text">${errors.pref}</span>`)}`;

const noticeStyles = ["border-rounded", "border-solid", "fill-rounded", "fill-solid"];

/* タブ。aria が true なら矢印キー、false ならTabキーで移動する */
const plans = [
  ["料金", "月額800円です。年払いにすると、1か月分が無料になります。"],
  ["支払い方法", `<ul style="margin: 0; padding-left: 1.25rem">
  <li>クレジットカード</li>
  <li>口座振替</li>
  <li>コンビニ払い（年払いのみ）</li>
</ul>`],
  ["解約", "設定の「契約」から、いつでも解約できます。解約した月の末日まで使えます。"],
];
const tab = ({ id, panels = plans, position = "top", aria = false }) => {
  const list = aria
    ? `<div class="dads-tab__list" role="tablist" aria-label="料金プラン">
${panels.map(([name], i) => `    <a class="dads-tab__tab" href="#${id}-${i + 1}" role="tab" aria-selected="${i === 0}"><span>${name}</span></a>`).join("\n")}
  </div>`
    : `<ul class="dads-tab__list" data-js-tab-list aria-labelledby="${id}-heading">
${panels.map(([name], i) => `    <li><a class="dads-tab__tab" href="#${id}-${i + 1}" data-js-tab${when(i === 0, ' aria-current="true"')}><span>${name}</span></a></li>`).join("\n")}
  </ul>`;
  const body = `<div class="dads-tab__panels">
${panels.map(([, html], i) => `    <div id="${id}-${i + 1}" class="dads-tab__panel"${when(aria, ' role="tabpanel" tabindex="0"')}>\n      ${indent(html, 6)}\n    </div>`).join("\n")}
  </div>`;
  const name = aria ? "dads-tab-aria" : "dads-tab";
  return `${when(!aria, `<h2 id="${id}-heading" class="dads-u-visually-hidden">料金プラン</h2>\n`)}<${name} class="dads-tab"${when(position !== "top", ` data-position="${position}"`)}>
  ${(position === "bottom" ? [body, list] : [list, body]).join("\n  ")}
</${name}>`;
};
const positions = ["top", "bottom", "left", "right"];

const orders = [
  ["1042", "12月20日", 4800, "準備中"],
  ["1038", "12月12日", 2300, "発送済み"],
  ["1031", "12月3日", 12600, "お届け済み"],
];
const sortIcons = {
  none: "M17 18.11L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM8 5.88L12.27 10L13 9.3L7.5 4L2 9.3L2.73 10L7 5.88V20H8V5.88Z",
  ascending: "M17 18.12L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM14 8.92L11.73 11L9 8.52V20H6V8.52L3.27 11L1 8.93L7.5 3L14 8.93Z",
  descending: "M7 5.88L2.73 10L2 9.3L7.5 4L13 9.3L12.27 10L8 5.88V20H7V5.88ZM10 15.08L12.27 13L15 15.48V4H18V15.48L20.73 13L23 15.07L16.5 21L10 15.07Z",
};
const table = ({ id, dense = false, lines = "bottom", stripe = false, hover = false, select: selectable = false, sort = false, caption = false, row = false, date = true, on = -1 }) => {
  const head = (text) => `<th class="dads-table__col-header" scope="col">${text}</th>`;
  const check = (attributes) => `<label class="dads-checkbox" data-size="sm">
  <span class="dads-checkbox__checkbox">
    <input class="dads-checkbox__input" type="checkbox"${attributes}>
  </span>
</label>`;
  const price = sort
    ? `<th class="dads-table__sort-header" scope="col">
  <div class="dads-table__sort-inner">
    <div class="dads-table__sort-label">
      <button class="dads-table__sort-button" type="button">
        金額
        <span class="dads-table__sort-icon">
          <svg class="dads-table__sort-svg" width="24" height="24" fill="currentcolor" aria-hidden="true">
            <path d="${sortIcons.none}"/>
          </svg>
        </span>
      </button>
    </div>
  </div>
</th>`
    : head("金額");
  const heads = [selectable && head('<span class="dads-u-visually-hidden">選択</span>'), head("注文番号"), date && head("注文日"), price, head("状態")];
  const rows = orders.map(([number, day, amount, status], i) => {
    const cells = [
      selectable && `<td>\n  ${indent(check(` aria-labelledby="${id}-${number}"${when(i === on, " checked")}`), 2)}\n</td>`,
      row ? `<th id="${id}-${number}" class="dads-table__row-header" scope="row">${number}</th>` : `<td id="${id}-${number}">${number}</td>`,
      date && `<td>${day}</td>`,
      `<td${when(sort, ` data-value="${amount}"`)}>${amount.toLocaleString("ja-JP")}円</td>`,
      `<td>${status}</td>`,
    ];
    return `<tr>\n  ${indent(cells.filter(Boolean).join("\n"), 2)}\n</tr>`;
  });
  const tag = caption ? "figure" : "div";
  return `<dads-scroll-shadow style="--scroll-shadow-padding: 0px">
  <${tag} class="dads-table" style="flex-grow: 1"${when(dense, ' data-size="dense"')}${when(stripe, " data-row-stripe")}${when(hover, " data-row-hover-highlight")}${when(selectable, " data-selectable")}>${when(caption, '\n    <figcaption class="dads-table__caption">12月の注文</figcaption>')}
    <table class="dads-table__table" data-width="full"${when(lines, ` data-cell-border${when(lines !== "all", `="${lines}"`)}`)} style="white-space: nowrap">
      <thead>
        <tr>
          ${indent(heads.filter(Boolean).join("\n"), 10)}
        </tr>
      </thead>
      <tbody>
        ${indent(rows.join("\n"), 8)}
      </tbody>
    </table>
  </${tag}>
</dads-scroll-shadow>`;
};
const sortScript = `const icons = {
  ascending: "${sortIcons.ascending}",
  descending: "${sortIcons.descending}",
};

document.addEventListener("click", (e) => {
  const header = e.target.closest(".dads-table__sort-button")?.closest("th");
  if (!header) return;
  const order = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
  header.setAttribute("aria-sort", order);
  header.querySelector("path").setAttribute("d", icons[order]);

  const body = header.closest("table").tBodies[0];
  const rows = [...body.rows];
  const before = rows.map((row) => row.offsetTop);
  const value = (row) => Number(row.cells[header.cellIndex].dataset.value) * (order === "ascending" ? 1 : -1);
  body.append(...rows.toSorted((a, b) => value(a) - value(b)));

  // 行を元の位置から滑らせる
  const style = getComputedStyle(body);
  rows.forEach((row, i) => {
    row.animate(
      { transform: [\`translateY(calc(\${before[i] - row.offsetTop}px * var(--lav-motion)))\`, "none"] },
      { duration: parseFloat(style.getPropertyValue("--lav-duration-slow")), easing: style.getPropertyValue("--lav-ease-out").trim() },
    );
  });
});`;

const terms = [
  "この規約は、サービスを利用するすべての人に適用されます。",
  "アカウントは1人につき1つまで作成できます。",
  "パスワードは他の人に教えないでください。",
  "投稿した内容の著作権は、投稿した人に残ります。",
  "他の人の権利を侵害する投稿は、予告なく削除することがあります。",
  "メンテナンスのため、サービスを一時的に止めることがあります。止めるときは、3日前までにお知らせします。",
  "料金を変更するときは、30日前までにメールで連絡します。",
  "解約した月の末日まで、サービスを利用できます。",
  "規約の内容は変更することがあります。変更後に利用を続けた場合は、同意したものとみなします。",
].map((term) => `<p>${term}</p>`).join("\n");
const closeIcon = `<svg class="dads-modal-dialog__close-icon" width="24" height="24" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z" fill="currentcolor"/>
</svg>`;
const opener = ({ id, label = "ダイアログを開く", size = "lg", type = "solid-fill", script = false }) =>
  `<button${when(script, ` id="${id}-open"`)} class="dads-button" type="button" data-size="${size}" data-type="${type}"${when(!script, ` command="show-modal" commandfor="${id}"`)}>${label}</button>`;
const dialog = ({ id, long = false, close = true, actions = true, width = "", scroll = "", fixed = false }) => {
  const [title, text, no, yes] = long ? ["利用規約の変更", terms, "あとで", "同意する"] : ["下書きを削除しますか？", "削除した下書きは元に戻せません。", "キャンセル", "削除する"];
  const body = `<div class="dads-modal-dialog__body">
  ${indent(text, 2)}
</div>`;
  return `<dialog id="${id}" class="dads-modal-dialog" aria-labelledby="${id}-title"${when(scroll, ` data-scroll="${scroll}"`)}${when(width, ` style="--modal-dialog-width: ${width}"`)}>
  <div class="dads-modal-dialog__dialog">
    <div class="dads-modal-dialog__header">
      <h2 id="${id}-title" class="dads-modal-dialog__heading" tabindex="-1" autofocus>${title}</h2>${when(close, `
      <button class="dads-modal-dialog__close" type="button" command="close" commandfor="${id}">
        ${indent(closeIcon, 8)}
        閉じる
      </button>`)}
    </div>
    ${indent(fixed ? `<div class="dads-modal-dialog__scroll-area">\n  ${indent(body, 2)}\n</div>` : body, 4)}${when(actions, `
    <div class="dads-modal-dialog__actions" style="display: flex; flex-wrap: wrap; justify-content: end; gap: 0.75rem">
      <button class="dads-button" type="button" data-size="md" data-type="outline" command="close" commandfor="${id}">${no}</button>
      <button class="dads-button" type="button" data-size="md" data-type="solid-fill" command="close" commandfor="${id}">${yes}</button>
    </div>`)}
  </div>
</dialog>`;
};

const barsIcon = `<svg class="dads-hamburger-menu-button__icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z" fill="currentcolor"/>
</svg>`;
const hamburger = ({ close = false, attrs = "" }) => `<button class="dads-hamburger-menu-button" type="button"${attrs}>
  ${indent(close ? closeIcon.replace("dads-modal-dialog__close-icon", "dads-hamburger-menu-button__icon") : barsIcon, 2)}
  ${close ? "閉じる" : "メニュー"}
</button>`;
const hamburgerIcon = `<button class="dads-hamburger-menu-icon-button" type="button">
  <svg class="dads-hamburger-menu-icon-button__icon" width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="メニュー">
    <path d="M39 23v2H5v-2h34Zm0-6H5v-2h34v2Zm0-8H5V7h34v2ZM31 33.2h8v1.5h-8v-1.5ZM29 33c-.4 1.2-.3 2.5-.5 3.7H30v1.2H23v-1.3H27l.4-2.7H24v-1.3c1.2 0 2.9.3 4.2 0l1 .5ZM14.5 31c2 .2 4.2.2 6.3 0v1.5h-6.3V31Zm-.8 4.9c2.5 0 5.3.2 8 0v1.5a85 85 0 0 0-8 0v-1.5ZM12.3 30.5c-.6 1.2-1 2.5-1.7 3.6.9.7 1.7 1.4 2.4 2.2l-1 1-2.2-2c-.9 1-2 2-3.7 3l-1.1-1c1.6-.8 2.8-1.8 3.7-3a27 27 0 0 0-2.6-1.8l.8-1a40 40 0 0 1 2.6 1.8c.7-1 1.2-2.2 1.4-3.3l1.4.5Z" fill="currentcolor"/>
  </svg>
</button>`;

const menuIcons = {
  ホーム: "M4 21V9l8-6 8 6v12h-6v-7h-4v7H4Zm2-2h2v-7h8v7h2v-9l-6-4.5L6 10v9Z",
  注文: "M5 3h14v18H5V3Zm2 2v14h10V5H7Zm2 3h6v2H9V8Zm0 4h6v2H9v-2Z",
  お知らせ: "M3 5h18v14H3V5Zm2 3.2V17h14V8.2l-7 4.8-7-4.8ZM6.2 7l5.8 4 5.8-4H6.2Z",
};
/* current は今いる項目の名前。children を開けるのは「注文」だけ */
const menuList = ({ type = "standard", size = "regular", icons = false, children = true, open = false, current = "ホーム", title = "" }) => {
  const item = (label, { depth = 0, parent = false } = {}) => {
    const attrs = `class="dads-menu-list__item"${parent ? ' type="button"' : ' href="#"'} data-type="${type}" data-size="${size}"${when(label === current, ' data-current aria-current="page"')}${when(parent, ` aria-expanded="${open}"${when(open, " data-expanded")}`)}`;
    const tag = parent ? "button" : "a";
    return `<${tag} ${attrs}>${when(icons && depth === 0, `
  <svg class="dads-menu-list__front-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
    <path d="${menuIcons[label]}"/>
  </svg>`)}
  <span class="dads-menu-list__label">${label}</span>${when(parent, `
  <svg class="dads-menu-list__end-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
    <path d="M12.5 17.1 3.5 8l1-1 8 8 8-8 1 1-9 9.1Z"/>
  </svg>`)}
</${tag}>`;
  };
  const list = (items, attrs = "") => `<ul class="dads-menu-list__list"${attrs}>
${items.map((html) => `  <li>\n    ${indent(html, 4)}\n  </li>`).join("\n")}
</ul>`;
  const sub = () => list(["注文履歴", "領収書"].map((label) => item(label, { depth: 1 })), ` style="--menu-list-indentation: 1"${when(!open, " hidden")}`);
  return `<div class="dads-menu-list">${when(title, `
  <h3 class="dads-menu-list__title" data-size="${size}">
    <span class="dads-menu-list__label">${title}</span>
  </h3>`)}
  ${indent(list([item("ホーム"), children ? `${item("注文", { parent: true })}\n${sub()}` : item("注文"), item("お知らせ")]), 2)}
</div>`;
};

const drawerOpener = (id) => hamburger({ attrs: ` command="show-modal" commandfor="${id}"` });
const drawer = ({ id, placement = "left" }) => `<dialog id="${id}" class="dads-drawer" data-placement="${placement}" aria-labelledby="${id}-heading">
  <h2 id="${id}-heading" class="dads-u-visually-hidden">メニュー</h2>
  <div class="dads-drawer__header">
    ${indent(hamburger({ close: true, attrs: ` command="close" commandfor="${id}"` }), 4)}
  </div>
  <div class="dads-drawer__body">
    ${indent(menuList({ icons: true }), 4)}
  </div>
</dialog>`;

const stepCheck = (ring) => `<svg class="dads-step-navigation__state-check" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="12"/>${when(ring, `
  <circle class="dads-step-navigation__check-ring" cx="12" cy="12" r="10.25" stroke-width="1.5"/>`)}
  <path d="M10 17.5 19.8 8l-1.5-1.5-8.1 8-4.1-4L4.5 12l5.6 5.5Z"/>
</svg>`;
const stepIcon = (path) => `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
  <path d="${path}"/>
</svg>`;
const hiddenText = (text) => `<span class="dads-u-visually-hidden">${text}</span>`;
const stateLabel = (text) => `<span class="dads-step-navigation__state-label">${text}</span>`;
const stepStates = {
  done: [stepCheck(false), hiddenText("済み")],
  "completed-1": [stepCheck(true), hiddenText("完了")],
  "completed-2": [stepCheck(true), hiddenText("完了")],
  editing: [stepIcon("M5.8 20c-.5 0-1-.2-1.3-.5-.3-.4-.5-.8-.5-1.3V5.6c0-.5.2-.9.5-1.3.4-.3.8-.5 1.3-.5h8L12 5.6H5.8v12.6h12.6V12l1.8-1.8v8c0 .5-.2 1-.5 1.3-.4.3-.8.5-1.3.5H5.8Zm3.6-5.4v-3.8l8.3-8.3a1.8 1.8 0 0 1 2.5 0l1.3 1.3.4.6a1.7 1.7 0 0 1 0 1.3c-.1.3-.2.5-.4.6l-8.3 8.3H9.4Zm1.8-1.8h1.3l5.2-5.2L17 7l-.7-.7-5.2 5.2v1.3Z"), stateLabel("編集中")],
  error: [stepIcon("M1 21 12 2l11 19H1Zm3.5-2h15L12 6 4.5 19Zm7.5-1c.3 0 .5-.1.7-.3.2-.2.3-.4.3-.7a1 1 0 0 0-.3-.7 1 1 0 0 0-.7-.3 1 1 0 0 0-.7.3 1 1 0 0 0-.3.7c0 .3.1.5.3.7.2.2.4.3.7.3Zm-1-3h2v-5h-2v5Z"), stateLabel("エラー")],
  skipped: ["", hiddenText("スキップされました")],
};
/* items は [題名, 状態, 説明] の並び。now は今のステップの番号 */
const steps = ({ items, now = 0, orientation = "horizontal", size = "normal", link = false }) => {
  const step = ([title, state = "", description = ""], i) => {
    const [icon, label] = stepStates[state] ?? [];
    const linked = link && state;
    const number = label
      ? `<span class="dads-step-navigation__number">
      ${i + 1}${when(icon, `
      <span class="dads-step-navigation__state-icon">
        ${indent(icon ?? "", 8)}
      </span>`)}
      ${label}
    </span>`
      : `<span class="dads-step-navigation__number">${i + 1}</span>`;
    return `<li class="dads-step-navigation__step"${when(state, ` data-state="${state}"`)}${when(i + 1 === now, ' aria-current="true"')}${when(i === 0, " data-first")}${when(i === items.length - 1, " data-last")}>
  <${linked ? 'a href="#"' : "span"} class="dads-step-navigation__header">
    <span class="dads-u-visually-hidden">ステップ</span>
    ${number}
    <span class="dads-step-navigation__title">${title}</span>
  </${linked ? "a" : "span"}>${when(description, `
  <p class="dads-step-navigation__description">${description}</p>`)}
</li>`;
  };
  const tag = link ? "nav" : "div";
  return `<${tag} class="dads-step-navigation" data-orientation="${orientation}" data-size="${size}"${when(link, ' aria-label="申し込みの手順"')}>${when(now, `
  <p class="dads-u-visually-hidden">全${items.length}ステップ中、${now}ステップ目</p>`)}
  <ul>
    ${indent(items.map(step).join("\n"), 4)}
  </ul>
</${tag}>`;
};
const orderSteps = (now, text = false) =>
  [["カート", "商品と数量"], ["お届け先", "住所と日時"], ["支払い", "カードか振込"], ["確認", "内容の確認"]].map(([title, note], i) => [title, i + 1 < now ? "done" : i + 1 === now ? "reached" : "", text ? note : ""]);

const searchBox = ({ id, size = "lg", scope = true, detail = false, open = false }) => `<div class="dads-search-box" data-size="${size}">
  <div class="dads-search-box__fields">${when(scope, `
    <label class="dads-search-box__select">
      <span>検索対象</span>
      <select name="${id}-scope" autocomplete="off">
        <option value="">すべて</option>
        <option value="title">件名</option>
        <option value="body">本文</option>
      </select>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/>
      </svg>
    </label>`)}
    <label class="dads-search-box__input">
      ${searchIcon}
      <span class="dads-u-visually-hidden">検索</span>
      <input id="${id}" type="search" name="${id}" autocomplete="off">
    </label>
  </div>${when(detail, `
  ${indent(
    disclosure({
      open,
      title: "詳細検索",
      body: "",
    })
      .replace('class="dads-disclosure"', 'class="dads-search-box__detail dads-disclosure"')
      .replace(/(<div class="dads-disclosure__content">)[\s\S]*(\n  <\/div>)/, (_, head, foot) => `${head}\n    ${indent(`${group({ id: `${id}-period`, label: "期間", size: "sm", items: [radio(`${id}-period`, { label: "指定なし", size: "sm", on: true }), radio(`${id}-period`, { label: "1か月以内", size: "sm" })] })}
<div class="dads-search-box__detail-actions" style="margin-top: 1.5rem">
  <button class="dads-button" type="submit" data-type="solid-fill" data-size="${size}">検索</button>
</div>`, 4)}${foot}`),
    2,
  )}`)}
  <button class="dads-button" type="submit" data-type="solid-fill" data-size="${size}">検索</button>
</div>`;

const pageArrows = { prev: ["前のページ", "m7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z"], next: ["次のページ", "M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z"] };
const pageNavigation = ({ id = "", kind = "arrow", size = "lg", now = 5, total = 10 }) => {
  const control = (to) => {
    const [label, path] = pageArrows[to];
    const icon = `<svg${when(kind !== "arrow", ' class="dads-button__icon"')} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
  <path d="${path}" fill="currentcolor"/>
</svg>`;
    const cls = kind === "arrow" ? `class="dads-page-navigation__arrow-button" type="button" data-size="${size}"` : `class="dads-button" type="button" data-type="${kind}" data-size="${size}"`;
    const inner = kind === "arrow" ? `${icon}\n<span class="dads-u-visually-hidden">${label}</span>` : to === "prev" ? `${icon}\n${label}` : `${label}\n${icon}`;
    return `<button ${cls} data-control="${to}">\n  ${indent(inner, 2)}\n</button>`;
  };
  return `<nav${when(id, ` id="${id}"`)} class="dads-page-navigation" aria-label="ページ">${when(now > 1, `\n  ${indent(control("prev"), 2)}`)}
  <span class="dads-page-navigation__counter">${now} / ${total}</span>${when(now < total, `\n  ${indent(control("next"), 2)}`)}
</nav>`;
};

const progress = ({ shape = "circle", type = "stacked", value = "", label = "読み込み中", active = true, id = "" }) => {
  const small = type === "inlined";
  const line = (cls, y, width) => `<line class="dads-progress-indicator__${cls}" x1="0" y1="${y}" x2="${small ? 80 : 240}" y2="${y}" stroke-width="${width}"${when(cls === "bar", ' pathLength="100"')}/>`;
  const circle = (cls, r, width) => `<circle class="dads-progress-indicator__${cls}" cx="${small ? 12 : 24}" cy="${small ? 12 : 24}" r="${r}" stroke-width="${width}"${when(cls === "bar", ' pathLength="100"')}/>`;
  const [w, h] = shape === "line" ? [small ? 80 : 240, 4] : small ? [24, 24] : [48, 48];
  const inner =
    shape === "line"
      ? [line("track", 2, 4), line("bar", 2, 4), line("border", 3.5, 1)]
      : [circle("track", small ? 8 : 22, small ? 3 : 4), `<g><g>${circle("bar", small ? 8 : 22, small ? 3 : 4)}</g></g>`, circle("border", small ? 9.5 : 23.5, 1)];
  return `<dads-progress-indicator${when(id, ` id="${id}"`)} class="dads-progress-indicator" data-type="${type}" intent="passive"${when(value !== "", ` value="${value}"`)}${when(active, " active")}>
  <svg class="dads-progress-indicator__${shape === "line" ? "linear" : "spinner"}" data-js-indicator width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="currentcolor" fill="none" aria-hidden="true">
    ${inner.join("\n    ")}
  </svg>
  <span class="dads-progress-indicator__label" data-js-label>${label}${when(value !== "", ' <span class="dads-progress-indicator__percentage" data-js-percentage></span>')}</span>
</dads-progress-indicator>`;
};

const calendar = ({ id = "", min = "", max = "" } = {}) => `<dads-calendar${when(id, ` id="${id}"`)} class="dads-calendar" role="application"${when(min, ` min-date="${min}" max-date="${max}"`)}>
  <div class="dads-u-visually-hidden"><h2 data-js-calendar-heading aria-live="polite"></h2></div>
  <div class="dads-calendar__controls">
    <span class="dads-select">
      <span class="dads-select__control">
        <select class="dads-select__select" data-size="sm" aria-label="年" data-js-year-select></select>
        <svg class="dads-select__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/>
        </svg>
      </span>
    </span>
    <div class="dads-calendar__navigation">
      <button class="dads-button dads-calendar__nav-button" type="button" data-size="sm" data-type="outline" data-js-prev-month-button>
        <svg width="16" height="16" viewBox="0 0 16 16" role="img" aria-label="前の月">
          <path d="m5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z" fill="currentcolor"/>
        </svg>
      </button>
      <p class="dads-calendar__current-month" data-js-current-month></p>
      <button class="dads-button dads-calendar__nav-button" type="button" data-size="sm" data-type="outline" data-js-next-month-button>
        <svg width="16" height="16" viewBox="0 0 16 16" role="img" aria-label="次の月">
          <path d="m6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z" fill="currentcolor"/>
        </svg>
      </button>
    </div>
  </div>
  <table class="dads-calendar__table" role="grid" data-js-calendar-table>
    <thead>
      <tr>
        ${["日", "月", "火", "水", "木", "金", "土"].map((day) => `<th class="dads-calendar__header-cell" scope="col">${day}</th>`).join("\n        ")}
      </tr>
    </thead>
    <tbody data-js-calendar-tbody>
      <template data-js-cell-template>
        <td class="dads-calendar__data-cell" role="gridcell">
          <button class="dads-calendar__date" type="button" data-js-date-button></button>
        </td>
      </template>
    </tbody>
  </table>
  <div class="dads-calendar__footer">
    <button class="dads-button" type="button" data-size="sm" data-type="text" data-js-delete-button>削除</button>
    <button class="dads-button" type="button" data-size="sm" data-type="outline" data-js-today-button>今日</button>
  </div>
</dads-calendar>`;

const calendarIcon = `<svg class="dads-date-picker__calendar-icon" width="24" height="24" viewBox="0 0 24 24" role="img" aria-label="カレンダー">
  <rect x="5" y="10" width="14" height="10" fill="Canvas"/>
  <path d="M9 16.5C7.62 16.5 6.5 15.38 6.5 14C6.5 12.62 7.62 11.5 9 11.5C10.38 11.5 11.5 12.62 11.5 14C11.5 15.38 10.38 16.5 9 16.5ZM5 22C3.9 22 3 21.09 3 20V6C3 4.91 3.91 4 5 4H6V2H8V4H16V2H18V4H19C20.09 4 21 4.91 21 6V20C21 21.09 20.09 22 19 22H5ZM5 20H19V10H5V20Z" fill="currentcolor"/>
</svg>`;
const datePicker = ({ id, type = "consolidated", size = "md", state = "", popup = true, value = [] }) => {
  const part = type === "separated" ? "separated-" : "";
  const inputs = [["year", "年"], ["month", "月"], ["day", "日"]].map(([name, label], i) => `<label class="dads-date-picker__${part}${name}">
  <span class="dads-date-picker__${part}label">${label}</span>
  <input class="dads-date-picker__${part}input" type="text" inputmode="numeric" pattern="[0-9]+"${when(value[i], ` value="${value[i]}"`)}${stateAttr(state)}${when(state === "error", ` aria-describedby="${id}-error"`)} data-js-${name}-input>
</label>`);
  return `<dads-date-picker class="dads-date-picker" data-type="${type}">
  <div class="dads-date-picker__controls" data-size="${size}">
    <div class="dads-date-picker__${part}inputs"${when(state && !part, ` data-${state}`)}>
      ${indent(inputs.join("\n"), 6)}
    </div>${when(popup, `
    <button class="dads-date-picker__calendar-button" type="button" aria-haspopup="dialog" aria-expanded="false"${when(state === "disabled" || state === "readonly", " disabled")} data-js-calendar-button>
      ${indent(calendarIcon, 6)}
      <svg class="dads-date-picker__calendar-chevron" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 17.1L3 8L4 7L12 15L20 7L21 8L12 17.1Z" fill="currentcolor"/>
      </svg>
    </button>
    <div class="dads-date-picker__calendar-popover" role="dialog" aria-label="カレンダー" aria-modal="true" data-js-calendar-popover style="display: none;">
      <div class="dads-date-picker__backdrop" data-js-backdrop></div>
      ${indent(calendar().replace(' role="application"', ' role="application" data-js-calendar'), 6)}
    </div>`)}
  </div>${when(state === "error", `
  <p id="${id}-error" class="dads-date-picker__error-text">＊正しい日付を入力してください。</p>`)}
</dads-date-picker>`;
};
const dateField = (o) => group({ id: o.id, label: o.label ?? "配送希望日", size: o.size, mark: o.mark ?? required, items: [datePicker(o)] });

const fileItem = ({ name = "", size = "", bytes = "", error = "" } = {}) => `<li class="dads-file-upload__file-item"${when(error, ' data-error="true"')}>
  <div class="dads-file-upload__file-marker"></div>
  <div class="dads-file-upload__file-info" data-js-file-info>
    <p>
      <span class="dads-file-upload__file-name" data-slot="fileName">${name}</span>
      <span class="dads-file-upload__file-meta">
        <span data-slot="fileSize">${size}</span>（<span data-slot="fileSizeBytes">${bytes}</span>バイト）
      </span>
    </p>${when(error, `\n    <p>＊${error}</p>`)}
  </div>
  <button class="dads-file-upload__remove-button dads-button" data-type="text" data-size="xs" type="button" data-js-remove-button>解除</button>
</li>`;
const fileTypeError = "JPEG、PNG、PDFのファイルを選択してください。";
const sentFiles = [
  { name: "領収書_12月.pdf", size: "842KB", bytes: "862,208" },
  { name: "商品の写真.jpg", size: "1.8MB", bytes: "1,887,436" },
];
/* 画面全体で受け取るときだけ、画面を覆う面を置く */
const fileUpload = ({ id, multiple = true, drop = true, whole = false, items = [], support = false }) => {
  const choose = `<div class="dads-file-upload__button-area">
  <button id="${id}-button" class="dads-button" data-type="outline" data-size="md" type="button" aria-labelledby="${id}-label ${id}-button" aria-describedby="${id}-selected ${id}-errors${when(support, ` ${id}-support`)}" data-js-select-button>
    ファイルを選択
  </button>${when(drop, `
  <span>または、</span>
  <span>このエリア内にドラッグ＆ドロップ</span>`)}
</div>`;
  return `<dads-file-upload class="dads-file-upload"${when(multiple, ' max-files="3"')} max-file-size="5MB"${when(drop && !whole, ' data-drop-area-size="normal"')} data-error-invalid-type="${fileTypeError}">
  <input id="${id}" class="dads-file-upload__input" type="file" name="${id}"${when(multiple, " multiple")} accept=".jpg,.jpeg,.png,.pdf" data-js-input>
  <div class="dads-u-visually-hidden" aria-live="polite" data-js-announcer></div>
  <div class="dads-u-visually-hidden" aria-live="assertive" data-js-announcer-assertive></div>
  <div class="dads-file-upload__inner">
    ${indent(drop ? `<div class="dads-file-upload__drop-area" data-js-drop-area>\n  ${indent(choose, 2)}\n</div>` : choose, 4)}
    <p id="${id}-selected" class="dads-file-upload__select-summary" data-js-select-summary></p>
    <ul id="${id}-errors" class="dads-file-upload__error-messages" data-js-error-messages></ul>
    <ul class="dads-file-upload__file-list" data-js-file-list${items.length ? `>\n      ${indent(items.map(fileItem).join("\n"), 6)}\n    ` : " hidden>"}</ul>
  </div>${when(whole, `
  <div class="dads-file-upload__viewport-overlay" data-js-viewport-overlay hidden>
    <div class="dads-file-upload__viewport-overlay-message">
      <span class="dads-file-upload__viewport-overlay-label" data-js-viewport-overlay-label hidden></span>
      <span>このエリア内にファイルを</span><span>ドラッグ＆ドロップ</span>
    </div>
  </div>`)}
  <template data-js-template>
    ${indent(fileItem(), 4)}
  </template>
</dads-file-upload>`;
};
const fileField = (o) =>
  field({ id: o.id, labelId: `${o.id}-label`, label: o.label ?? "添付ファイル", mark: optional, support: `JPEG、PNG、PDF。1ファイル5MBまで${when(o.multiple !== false, "、3ファイルまで")}`, control: fileUpload({ ...o, support: true }) });

const chevronDown = (cls) => `<svg class="${cls}" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentcolor"/>
</svg>`;
/* 項目は [文字, 開くメガメニューのid]。idがなければリンクにする */
const horizontalMenu = ({ items = [["ホーム"], ["注文"], ["お知らせ"]], current = "", icons = false, panels = {} }) => `<ul class="dads-horizontal-menu"${when(Object.keys(panels).length, " data-js-mega-menu-navigation")}>
${items
  .map(([label, target]) => `  <li class="dads-horizontal-menu__item">
    <${target ? `button class="dads-horizontal-menu__item-inner" type="button" popovertarget="${target}"` : `a class="dads-horizontal-menu__item-inner" href="#"${when(label === current, ' aria-current="page"')}`}>${when(icons, `
      <svg class="dads-horizontal-menu__front-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
        <path d="${menuIcons[label]}"/>
      </svg>`)}
      <span class="dads-horizontal-menu__label">${label}</span>${when(target, `
      ${indent(chevronDown("dads-horizontal-menu__chevron"), 6)}`)}
    </${target ? "button" : "a"}>${when(target, `
    ${indent(panels[target] ?? "", 4)}`)}
  </li>`)
  .join("\n")}
</ul>`;

const megaColumn = (title, items) => `<div class="dads-mega-menu__menu">
  <div class="dads-menu-list">
    <h3 class="dads-menu-list__title" data-size="regular">
      <span class="dads-menu-list__label">${title}</span>
    </h3>
    <ul class="dads-menu-list__list">
${items
  .map((label) => `      <li>
        <a class="dads-menu-list__item" href="#" data-type="standard" data-size="regular">
          <span class="dads-menu-list__label">${label}</span>
        </a>
      </li>`)
  .join("\n")}
    </ul>
  </div>
</div>`;
const megaBanner = `<div class="dads-mega-menu__banner-menu">
  <ul class="dads-mega-menu__banner-list">
    <li>
      <a class="dads-mega-menu__banner" href="#">
        <img class="dads-mega-menu__banner-image" src="images/slide-3.svg" width="248" height="140" alt="">
        <span class="dads-mega-menu__banner-inner">
          <span class="dads-mega-menu__banner-label">春の新商品</span>
          <svg class="dads-mega-menu__banner-end-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
            <path d="m8 21 9-9-9-9 1.4-1.4L19.8 12 9.4 22.4z"/>
          </svg>
        </span>
      </a>
    </li>
  </ul>
</div>`;
const megaMenus = {
  商品: { text: "カテゴリーや目的から商品を探せます。", link: "すべての商品", columns: [["カテゴリー", ["文房具", "バッグ", "食器"]], ["目的で探す", ["贈り物", "セール", "新着"]]] },
  サポート: { text: "使い方や手続きを調べられます。", link: "サポートのトップ", columns: [["手続き", ["返品と交換", "領収書", "退会"]], ["使い方", ["はじめての方へ", "お支払い", "配送"]]] },
};
const megaMenu = ({ id, title = true, columns = 2, banner = false }) => {
  const panels = Object.entries(megaMenus).map(([name, menu], i) => [
    `${id}-${i + 1}`,
    `<dads-mega-menu id="${id}-${i + 1}" class="dads-mega-menu" popover="auto">
  ${indent([
    title && `<div class="dads-mega-menu__title">
  <h2 class="dads-mega-menu__heading">${name}</h2>
  <p class="dads-mega-menu__description">${menu.text}</p>
  <p class="dads-mega-menu__parent-link"><a class="dads-link" href="#">${menu.link}</a></p>
</div>`,
    ...menu.columns.slice(0, columns).map((column) => megaColumn(...column)),
    banner && megaBanner,
  ].filter(Boolean).join("\n"), 2)}
</dads-mega-menu>`,
  ]);
  return `<nav aria-label="メインメニュー">
  ${indent(horizontalMenu({ items: Object.keys(megaMenus).map((name, i) => [name, panels[i][0]]), panels: Object.fromEntries(panels) }), 2)}
</nav>`;
};

const listMarks = { number: ["1. ", "2. ", "3. "], circle: ["①　", "②　", "③　"] };
/* 項目が配列のときは、2つ目を子のリストにする */
const list = ({ items, mark = "", spacing = "8", link = false }) => `<ul class="dads-list"${when(mark, ' data-marker="number"')}${when(spacing, ` data-spacing="${spacing}"`)}>
${items
  .map((item, i) => {
    const [text, child] = [item].flat();
    const label = `${when(mark, `<span>${listMarks[mark]?.[i]}</span>`)}${text}`;
    const body = link ? `<a class="dads-link" href="#">${label}</a>` : label;
    return child ? `  <li>\n    ${body}\n    ${indent(list({ ...child, spacing }), 4)}\n  </li>` : `  <li>${body}</li>`;
  })
  .join("\n")}
</ul>`;
const returns = ["注文履歴を開く", "返品する商品を選ぶ", "理由を選んで送信する"];

const sections = [["アニメーション", "#motion"], ["使用例", "#examples"], ["属性とクラス", "#attrs"], ["JavaScript", "#js"]];
const toc = ({ id, border = "", items = sections, nested = false }) => {
  const entries = (list) => list.map(([name, href]) => `<li><a class="dads-link" href="${href}">${name}</a></li>`).join("\n");
  return `<nav class="dads-toc"${when(border, ` data-border="${border}"`)} aria-labelledby="${id}-heading">
  <h2 id="${id}-heading" class="dads-toc__heading">このページの内容</h2>
  <ul class="dads-list" data-spacing="8">
    ${indent(nested ? `<li>\n  <a class="dads-link" href="#main">目次</a>\n  <ul class="dads-list" data-spacing="8">\n    ${indent(entries(items), 4)}\n  </ul>\n</li>` : entries(items), 4)}
  </ul>
</nav>`;
};

const slides = ["山と太陽の絵", "海とヨットの絵", "3輪の花の絵", "夜の街と月の絵"];
const slideImage = (n, alt = "") => `<img src="images/slide-${n}.svg" width="960" height="540" alt="${alt}">`;
const pageArrow = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
  <path d="${d}" fill="currentcolor"/>
</svg>`;
const carousel = ({ id, heading = false, count = 4, link = true }) => {
  const shown = slides.slice(0, count);
  const href = when(link, ' href="#"');
  return `<dads-carousel class="dads-carousel" breakpoint-rem="64" role="region" ${heading ? `aria-labelledby="${id}-heading"` : 'aria-label="おすすめ"'} data-js-unit="スライド">
  <div class="dads-carousel__inner">${when(heading, `
    <h2 id="${id}-heading" class="dads-carousel__heading">おすすめ</h2>`)}
    <div class="dads-carousel__panels">
      <div class="dads-carousel__panel-set">
        <p class="dads-carousel__number dads-carousel__panel-number" aria-current="true" aria-hidden="true" data-js-current-number></p>
        <div class="dads-carousel__main" aria-live="polite" aria-atomic="true">
          <div class="dads-carousel__main-panel" data-js-main-panel>
            <a class="dads-carousel__main-link"${href} data-js-main-link>
              <span class="dads-u-visually-hidden" data-js-main-label>スライド1</span>
              <div class="dads-carousel__image-container" data-js-main-images>
                ${slideImage(1, shown[0])}
              </div>
            </a>
          </div>
        </div>
        <p class="dads-carousel__next">
          <button type="button" data-js-next-button>
            <span class="dads-carousel__next-image-container" data-js-next-image-container>
              ${slideImage(2)}
            </span>
            <span class="dads-carousel__next-image-label">次のスライド</span>
          </button>
        </p>
        <div class="dads-carousel__main-bg"><div data-js-main-bg></div></div>
        <div class="dads-carousel__next-bg"><div data-js-next-bg></div></div>
      </div>
    </div>
    <div class="dads-carousel__controls">
      <dads-carousel-step-nav>
        <ul class="dads-carousel__step-nav" role="tablist" aria-label="スライド選択">
${shown
  .map((_, i) => `          <li role="presentation">
            <button class="dads-carousel__step dads-carousel__number" type="button" role="tab">
              <span class="dads-u-visually-hidden">スライド</span>${i + 1}
            </button>
          </li>`)
  .join("\n")}
        </ul>
      </dads-carousel-step-nav>
      <p class="dads-carousel__page-nav">
        <button type="button" data-js-prev-slide-button>
          ${indent(pageArrow("m5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z"), 10)}
          <span class="dads-u-visually-hidden">前のスライド</span>
        </button>
        <span data-js-current-slide></span>
        <button type="button" data-js-next-slide-button>
          ${indent(pageArrow("m6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z"), 10)}
          <span class="dads-u-visually-hidden">次のスライド</span>
        </button>
      </p>
      <details class="dads-carousel__others dads-disclosure">
        <summary class="dads-disclosure__summary">
          ${indent(disclosure({ title: "", body: "" }).match(/<svg[\s\S]*?<\/svg>/)[0].replace(/\n {4}/g, "\n"), 10)}
          すべてのスライド
        </summary>
        <div class="dads-carousel__others-content dads-disclosure__content">
          <ul data-js-slide-container>
${shown
  .map((alt, i) => `            <li class="dads-carousel__panel-set" data-js-slide>
              <p class="dads-carousel__number dads-carousel__panel-number" aria-hidden="true">${i + 1}</p>
              <div class="dads-carousel__main">
                <a class="dads-carousel__main-link"${href}>
                  <span class="dads-u-visually-hidden">スライド${i + 1}</span>
                  <div class="dads-carousel__image-container">
                    ${slideImage(i + 1, alt)}
                  </div>
                </a>
              </div>
              <div class="dads-carousel__main-bg"><div data-js-bg-container></div></div>
            </li>`)
  .join("\n")}
          </ul>
        </div>
      </details>
    </div>
  </div>
</dads-carousel>`;
};

/* 引用ブロック */
const quoteBodies = {
  one: `<p>商品の到着から8日以内であれば、返品できます。返品の送料はお客様の負担です。</p>`,
  many: `<p>商品の到着から8日以内であれば、返品できます。</p>
  <p>開封した商品と、名入れをした商品は返品できません。</p>`,
  list: `<p>次の商品は返品できません。</p>
  <ul class="dads-list" data-spacing="4">
    <li>開封した商品</li>
    <li>名入れをした商品</li>
  </ul>`,
};
const blockquote = ({ body = "one" } = {}) => `<blockquote class="dads-blockquote">
  ${quoteBodies[body]}
</blockquote>`;

/* 説明リスト。marker: "" / bullet / number / icon */
const orderFacts = [["注文番号", "A-20261224"], ["配送方法", "宅配便"], ["お届け予定", "12月27日の午前中"]];
const descriptionList = ({ marker = "", items = orderFacts }) => {
  const mark = (i) => ({ number: `<span>${i + 1}.</span>`, icon: `<span>${checkIcon("").replace(' class=""', "").replace(/"24"/g, '"20"').replace(/\n\s*/g, "")}</span>` })[marker] ?? "";
  const type = { bullet: "bullet", number: "custom", icon: "custom" }[marker];
  return `<dl class="dads-description-list"${when(type, ` data-marker="${type}"`)}>
${items.map(([term, text], i) => `  <div class="dads-description-list__item">
    <dt>${mark(i)}${term}</dt>
    <dd>${text}</dd>
  </div>`).join("\n")}
</dl>`;
};

const divider = ({ tag = "hr", color = "solid-gray-420", line = "solid", width = "1" } = {}) =>
  `<${tag} class="dads-divider" data-color="${color}" data-style="${line}" data-width="${width}">${when(tag === "div", "</div>")}`;

const image = ({ n = 1, alt = "山と太陽の絵", caption = "dashed", bordered = true, full = false, link = false }) => {
  const tag = link ? "a" : "div";
  return `<figure class="dads-image"${when(full, " data-full-width")}>
  <${tag} class="dads-image__image-area"${when(link, ' href="#"')}${when(bordered && !link, " data-bordered")}>
    <img class="dads-image__img" src="images/slide-${n}.svg" width="480" height="270" alt="${alt}">
  </${tag}>${when(caption, `
  <figcaption class="dads-image__caption"${when(caption !== "plain", ` data-style="${caption}"`)}>夏の企画展のメインビジュアル</figcaption>`)}
</figure>`;
};

const emergencyBanner = ({ time = true, action = true } = {}) => `<article class="dads-emergency-banner">
  <header class="dads-emergency-banner__header">
    <h2 class="dads-emergency-banner__heading">【緊急】大雪のため、北海道への配送を停止しています</h2>${when(time, `
    <time class="dads-emergency-banner__timestamp" datetime="2026-12-24T06:00:00+09:00">2026年12月24日 06:00更新</time>`)}
  </header>
  <div class="dads-emergency-banner__body">
    <p>再開の見込みは立っていません。発送前の注文は、注文履歴から取り消せます。</p>
  </div>${when(action, `
  <div class="dads-emergency-banner__action">
    <a class="dads-emergency-banner__button" href="#" target="_blank">
      配送状況を確認する
      <span class="dads-emergency-banner__button-icon">
        ${indent(newTabIcon("dads-emergency-banner__button-icon-glyph"), 8)}
      </span>
    </a>
  </div>`)}
</article>`;

const helpIcon = `<svg class="dads-utility-link__lead-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentcolor" stroke-width="2" aria-hidden="true">
  <circle cx="12" cy="12" r="9"/>
  <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16v1.5"/>
</svg>`;
const utilityLink = ({ label = "ヘルプ", icon = false, tab: newTab = false }) => `<a class="dads-utility-link" href="#"${when(newTab, ' target="_blank"')}>${when(icon, `
  ${indent(helpIcon, 2)}`)}
  <span class="dads-utility-link__label">${esc(label)}</span>${when(newTab, `
  ${indent(newTabIcon("dads-utility-link__tail-icon"), 2)}`)}
</a>`;

/* メニューリストボックスとランゲージセレクターのボタン */
const boxOpener = ({ id, label, icon = "", size = "md", look = "outlined", weight = "normal", attrs }) => `<button id="${id}-opener" class="dads-menu-list-box__opener" type="button" data-js-opener ${attrs} aria-expanded="false" data-size="${size}" data-style="${look}" data-text-weight="${weight}">${when(icon, `
  <svg class="dads-menu-list-box__opener-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
    <path d="${icon}"/>
  </svg>`)}
  ${label}
  <svg class="dads-menu-list-box__opener-arrow" width="16" height="16" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
    <path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z"/>
  </svg>
</button>`;
const boxActions = {
  編集: "M4 20v-4.2L15.8 4 20 8.2 8.2 20H4Zm2-2h1.4l9.8-9.8-1.4-1.4L6 16.6V18Z",
  複製: "M8 3h12v14H8V3Zm2 2v10h8V5h-8ZM4 7h2v12h10v2H4V7Z",
  削除: "M9 3h6v2h5v2H4V5h5V3ZM6 8h12v13H6V8Zm2 2v9h8v-9H8Z",
};
const menuListBox = ({ id, icons = true, ...o }) => `<dads-menu-list-box class="dads-menu-list-box">
  ${indent(boxOpener({ ...o, id, label: "操作", attrs: `aria-controls="${id}-menu" aria-haspopup="menu"` }), 2)}
  <div class="dads-menu-list-box__popup" data-js-popup hidden>
    <div class="dads-menu-list">
      <ul id="${id}-menu" class="dads-menu-list__list" data-js-menu role="menu" aria-labelledby="${id}-opener">
${Object.entries(boxActions).map(([label, path]) => `        <li role="presentation">
          <button class="dads-menu-list__item" type="button" data-type="box" data-size="regular" role="menuitem" data-js-menu-item>${when(icons, `
            <svg class="dads-menu-list__front-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentcolor" aria-hidden="true">
              <path d="${path}"/>
            </svg>`)}
            <span class="dads-menu-list__label">${label}</span>
          </button>
        </li>`).join("\n")}
      </ul>
    </div>
  </div>
</dads-menu-list-box>`;

const globe = "M12 21.5A9.5 9.5 0 0 1 2.5 12c0-5.2 4.3-9.5 9.5-9.5s9.6 4.3 9.5 9.5c0 5.2-4.3 9.5-9.5 9.5Zm0-1.5c1-1.3 1.7-2.8 2.1-4.3H10c.4 1.5 1 3 2.1 4.3Zm-2-.3c-.8-1.2-1.4-2.6-1.7-4H5c1 2 3 3.5 5.2 4Zm4 0c2.2-.5 4-2 5-4h-3.3c-.4 1.4-1 2.8-1.8 4Zm-9.7-5.5H8a13 13 0 0 1 0-4.4H4.3a8 8 0 0 0 0 4.4Zm5.2 0h5c.2-1.5.2-3 0-4.4h-5c-.2 1.5-.2 3 0 4.4Zm6.5 0h3.7a8 8 0 0 0 0-4.4H16c.2 1.5.2 3 0 4.4Zm-.3-5.9H19c-1-2-3-3.5-5.2-4 .8 1.2 1.4 2.6 1.8 4Zm-5.8 0H14A12 12 0 0 0 12 4a12 12 0 0 0-2.1 4.3Zm-5 0h3.4c.4-1.4 1-2.8 1.8-4-2.3.5-4.1 2-5.2 4Z";
const languages = [["ja", "日本語"], ["en", "English"], ["zh-cn", "简体中文"], ["ko", "한국어"], ["vi", "Tiếng Việt"]];
const languageSelector = ({ id, now = "ja", ...o }) => `<dads-language-selector class="dads-language-selector">
  <div class="dads-menu-list-box">
    ${indent(boxOpener({ ...o, id, label: "Language", icon: globe, attrs: `aria-controls="${id}-popup"` }), 4)}
    <div id="${id}-popup" class="dads-menu-list-box__popup" data-js-popup hidden>
      <div class="dads-menu-list">
        <ul class="dads-menu-list__list" data-js-menu>
${languages.map(([lang, label]) => `          <li>
            <a class="dads-menu-list__item" data-js-menu-item href="#" lang="${lang}" hreflang="${lang}" data-type="box" data-size="regular"${when(lang === now, ' data-current aria-current="true"')}>
              ${indent(checkIcon("dads-menu-list__front-icon dads-language-selector__check"), 14)}
              <span class="dads-menu-list__label">${label}</span>
            </a>
          </li>`).join("\n")}
        </ul>
      </div>
    </div>
  </div>
</dads-language-selector>`;

const seg = (name, label, options, value) => ({ kind: "seg", name, label, options: options.map((o) => [o, o].flat().slice(0, 2)), value });
const toggle = (name, label, value = false) => ({ kind: "switch", name, label, value });
const text = (name, label, value) => ({ kind: "text", name, label, value });
const pick = (name, label, options, value) => ({ kind: "select", name, label, options: options.map((o) => [o, o].flat().slice(0, 2)), value });

const errors = { name: "＊氏名を入力してください。", memo: "＊お問い合わせ内容を入力してください。", pref: "＊都道府県を選んでください。" };
const focusMotion = { name: "フォーカスしたとき", dur: ["slow", 1], ease: "spring", note: "外側に輪が5px広がる", play: "focus" };
const shakeMotion = { name: "エラーになったとき", dur: ["slow", 0.7], ease: "out", note: "左右に最大7px揺れて、エラーの文が8px上から出る", play: "replay", state: { state: "error" } };

export const components = [
  {
    id: "button",
    name: "ボタン",
    cls: "dads-button",
    cat: "操作",
    lead: "保存や送信などの操作に使います。ページ遷移にはリンクを使ってください。",
    tile: () => '<button class="dads-button" type="button" data-type="solid-fill" data-size="lg">保存する</button>',
    controls: [
      seg("type", "種類", ["solid-fill", "outline", "text"], "solid-fill"),
      seg("size", "サイズ", ["lg", "md", "sm", "xs"], "lg"),
      text("text", "ラベル", "保存する"),
      toggle("icon", "アイコン"),
      toggle("off", "無効にする"),
    ],
    render: (s) =>
      `<button class="dads-button" type="button"\n  data-type="${s.type}" data-size="${s.size}"${when(s.off, " disabled")}>${when(s.icon, `\n  ${indent(plusIcon("dads-button__icon"), 2)}\n  `)}${esc(s.text)}${when(s.icon, "\n")}</button>`,
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "2px上がって影が付き、光の帯が横切る", play: "hover" },
      { name: "押したとき", dur: ["fast", 1], ease: "bounce", note: "0.94倍に縮む", play: "press" },
      { name: "離したとき", dur: ["slow", 1], ease: "bounce", note: "元の大きさに戻り、外側に輪が14px広がる", play: "release" },
    ],
    examples: [
      ...["solid-fill", "outline", "text"].map((type) => ({
        title: type,
        html: [...["lg", "md", "sm", "xs"].map((size) => `<button class="dads-button" type="button" data-type="${type}" data-size="${size}">保存する</button>`), `<button class="dads-button" type="button" data-type="${type}" data-size="md" disabled>保存する</button>`].join("\n"),
      })),
      {
        title: "リンクとして使う",
        html: `<a class="dads-button" href="#" data-type="outline" data-size="md">
  別のタブで開く
  ${indent(newTabIcon("dads-button__icon"), 2)}
</a>
<a class="dads-button" role="link" aria-disabled="true" data-type="outline" data-size="md">無効のリンク</a>`,
      },
    ],
    attrs: [
      ["class", ["dads-button"], "必須"],
      ["data-type", ["solid-fill", "outline", "text"], "種類"],
      ["data-size", ["lg", "md", "sm", "xs"], "サイズ。smとxsも、押せる範囲の高さは44px"],
      ["disabled", [], "無効にする。aタグでは aria-disabled=\"true\" を使う"],
      ["dads-button__icon", [], "アイコンに付けるクラス"],
    ],
  },
  {
    id: "switch",
    name: "スイッチ",
    cls: "dads-switch-on-off / dads-switch-mode",
    short: "dads-switch-*",
    cat: "選択",
    words: "トグル 切り替え",
    lead: "押すとすぐに反映される設定に使います。オン・オフ用と、2つのモードの切り替え用があります。",
    tile: () => `${switchOnOff({ id: "t-switch", on: true, extra: ' aria-label="通知"' })}\n${switchMode({})}`,
    controls: [
      seg("kind", "種類", [["on-off", "オン・オフ"], ["mode", "モード"]], "on-off"),
      toggle("off", "無効にする"),
    ],
    render: (s, id = "") =>
      s.kind === "mode" ? switchMode({ off: s.off }) : switchOnOff({ id: `${id}notice`, off: s.off, extra: ' aria-label="通知を受け取る"' }),
    motion: [
      { name: "オンにしたとき", dur: ["slow", 1], ease: "spring", note: "つまみが20px動き、チェックが回りながら出る", play: "click", on: "[data-js-toggle]" },
      { name: "押している間", dur: ["slow", 1], ease: "spring", note: "つまみが横に1.28倍伸びる", play: "press", on: "[data-js-toggle]" },
      { name: "モードを替えたとき", dur: ["slow", 1], ease: "spring", note: "つまみが32px動く", play: "click", on: '[data-js-option][aria-checked="false"]', state: { kind: "mode" } },
    ],
    examples: [
      {
        title: "ラベルと組み合わせる",
        html: field({ id: "mail", label: "メール通知", support: "返信が付いたときに届きます。", control: switchOnOff({ id: "mail", on: true, extra: ' aria-describedby="mail-support"' }) }),
      },
      { title: "無効", html: `${switchOnOff({ id: "off-1", off: true, extra: ' aria-label="通知を受け取る"' })}\n${switchOnOff({ id: "off-2", on: true, off: true, extra: ' aria-label="通知を受け取る"' })}\n${switchMode({ off: true })}` },
    ],
    scripts: ["switch-on-off.js", "switch-mode.js"],
    attrs: [
      ["aria-checked", ["true", "false"], "オンとオフ。モード用では、選んでいるほうを true にする"],
      ["data-js-toggle", [], "オン・オフ用のボタンに付ける"],
      ["data-js-option", [], "モード用の2つのボタンに付ける"],
      ["disabled", [], "無効にする"],
      ["change", [], "切り替わったときに、ボタンから出るイベント"],
    ],
  },
  {
    id: "checkbox",
    name: "チェックボックス",
    cls: "dads-checkbox",
    cat: "選択",
    lead: "複数選べる項目に使います。",
    tile: () => `<div>\n${checkbox({ label: "メールで通知する", on: true })}\n${checkbox({ label: "ログイン状態を保持" })}\n</div>`,
    controls: [
      seg("size", "サイズ", sizes, "md"),
      text("label", "ラベル", "メールで通知する"),
      toggle("on", "チェックを入れる", true),
      toggle("error", "エラー"),
      toggle("off", "無効にする"),
    ],
    render: (s) => checkbox(s),
    motion: [
      { name: "チェックしたとき", dur: ["slow", 1], ease: "spring", note: "塗りが中心から広がり、チェックが左から描かれる", play: "click", on: "input", state: { on: false, size: "lg" } },
      { name: "押している間", dur: ["fast", 1], ease: "bounce", note: "0.82倍に縮む", play: "press", state: { size: "lg" } },
      { name: "離したとき", dur: ["slow", 1], ease: "out", note: "外側に輪が8px広がる", play: "release", state: { size: "lg" } },
    ],
    examples: [
      { title: "グループにする", html: group({ id: "notice", label: "通知の方法", support: "いくつでも選べます。", items: ["メール", "アプリ", "SMS"].map((label, i) => checkbox({ label, on: i < 2 })) }) },
      { title: "エラー", html: group({ id: "agree", label: "利用規約", mark: required, error: "＊同意が必要です。", items: [checkbox({ label: "利用規約に同意する", error: true })] }) },
      {
        title: "一部だけ選んだ状態",
        html: `<div id="days">
  ${indent(checkbox({ label: "平日すべて", extra: " data-all" }), 2)}
  ${indent(["月曜日", "火曜日", "水曜日"].map((label, i) => checkbox({ label, on: i === 1 })).join("\n"), 2)}
</div>`,
        script: `const days = document.querySelector("#days");
const all = days.querySelector("[data-all]");
const each = [...days.querySelectorAll("input:not([data-all])")];

const update = () => {
  all.checked = each.every((input) => input.checked);
  all.indeterminate = !all.checked && each.some((input) => input.checked);
};

days.addEventListener("change", (e) => {
  if (e.target === all) each.forEach((input) => (input.checked = all.checked));
  update();
});
update();`,
      },
    ],
    attrs: [
      ["data-size", sizes, "サイズ"],
      ["checked", [], "最初から選んでおく"],
      ["aria-invalid", ["true"], "エラーの色にする"],
      ["disabled", [], "無効にする"],
      ["indeterminate", [], "一部だけ選んだ状態。HTMLには書けないので、JavaScriptで設定する"],
    ],
  },
  {
    id: "card",
    name: "カード",
    cls: "dads-card-example-1 〜 6",
    short: "dads-card-example-*",
    cat: "表示",
    lead: "一覧の1件分をまとめる枠です。DADSに共通のクラスはなく、作例ごとのクラスを使います。",
    tile: () => cards[1](),
    controls: [seg("example", "作例", ["1", "2", "3", "4", "5", "6"], "1")],
    render: (s, id = "") => cards[s.example](id),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "6px上がって影が伸びる", play: "hover" },
      { name: "押したとき", dur: ["slow", 1], ease: "spring", note: "0.98倍に縮む。全体を押せるカードだけ", play: "press" },
      { name: "選んだとき", dur: ["base", 1], ease: "out", note: "紫の枠が3px付く。作例6だけ", play: "click", on: "input", state: { example: "6" } },
    ],
    examples: [
      {
        title: "並べる",
        html: `<ul class="dads-card-example-1-list">
${["富良野のラベンダー畑|北海道。7月が見頃です。", "たんばらラベンダーパーク|群馬県。7月中旬から咲きます。", "河口湖のラベンダー|山梨県。6月下旬から咲きます。"].map((row) => {
  const [title, body] = row.split("|");
  return `  <li>\n    ${indent(cards[1]().replace("富良野のラベンダー畑", title).replace("北海道。7月が見頃です。", body), 4)}\n  </li>`;
}).join("\n")}
</ul>`,
      },
    ],
    attrs: [
      ["dads-card-example-1", [], "全体がリンク。絵の代わりにアイコンを置く"],
      ["dads-card-example-2", [], "絵が左。幅36rem以下では絵が上になる"],
      ["dads-card-example-3", [], "見出しがリンク。著者のアイコン付き"],
      ["dads-card-example-4", [], "メニューとボタン付き"],
      ["dads-card-example-5", [], "絵の上に日付が載る"],
      ["dads-card-example-6", [], "チェックボックスで選ぶ"],
      ["dads-card-example-*-list", [], "並べるときに、ulに付けるクラス"],
    ],
  },
  {
    id: "input-text",
    name: "インプットテキスト",
    cls: "dads-input-text",
    cat: "入力",
    words: "入力欄 テキストフィールド フォーム",
    lead: "1行の文字を入力する欄です。フォームコントロールラベルと組み合わせて使います。",
    tile: () => field({ id: "t-name", label: "氏名", control: textInput({ id: "t-name", extra: ' placeholder="山田 花子" autocomplete="off"' }) }),
    controls: [seg("size", "サイズ", sizes, "md"), seg("state", "状態", states, "")],
    render: (s, id = "") =>
      field({ id: `${id}name`, label: "氏名", size: s.size, mark: s.state === "readonly" ? locked : required, control: textInput({ id: `${id}name`, size: s.size, state: s.state, value: ["readonly", "disabled"].includes(s.state) ? "山田 花子" : "", error: when(s.state === "error", errors.name) }) }),
    motion: [focusMotion, shakeMotion].map((m) => ({ ...m, on: m.play === "focus" ? "input" : undefined })),
    examples: [
      { title: "補足を付ける", html: field({ id: "mail", label: "メールアドレス", mark: required, support: "確認のメールを送ります。", control: textInput({ id: "mail", type: "email", extra: ' autocomplete="email" aria-describedby="mail-support"' }) }) },
      { title: "サイズ", html: sizes.map((size) => textInput({ id: `size-${size}`, size, extra: ` aria-label="${size}" placeholder="${size}"` })).join("\n") },
    ],
    attrs: [
      ["data-size", sizes, "高さ。56px、48px、40px"],
      ["aria-invalid", ["true"], "エラーの色にする。付いたときに揺れる"],
      ["readonly", [], "読み取り専用。枠が破線になる"],
      ["disabled", [], "無効にする"],
      ["dads-input-text__error-text", [], "エラーの文に付けるクラス"],
    ],
  },
  {
    id: "notification-banner",
    name: "ノティフィケーションバナー",
    cls: "dads-notification-banner",
    cat: "表示",
    words: "通知 お知らせ アラート",
    lead: "処理の結果やエラー、お知らせをページの中に出します。",
    tile: () => banner({ id: "t-banner" }),
    controls: [
      pick("type", "種類", Object.keys(bannerTypes), "success"),
      seg("style", "スタイル", ["standard", "color-chip"], "standard"),
      toggle("close", "閉じるボタン", true),
      toggle("actions", "操作ボタン"),
    ],
    render: (s, id = "") => banner({ ...s, id: `${id}banner` }),
    motion: [
      { name: "出るとき", dur: ["slow", 1], ease: "spring", note: "28px下から0.94倍で出て、アイコンが遅れて回る", play: "replay" },
      { name: "閉じるとき", dur: ["slow", 0.7], ease: "out", note: "高さが0になるまで縮み、下の内容が上がる", play: "close" },
      { name: "左の帯", dur: ["slow", 1.2], ease: "out", note: "上から下へ伸びる。color-chipだけ", play: "replay", state: { style: "color-chip", type: "info-1" } },
    ],
    examples: [
      ...Object.keys(bannerTypes).map((type) => ({ title: type, html: banner({ id: `type-${type}`, type, close: false }) })),
      {
        title: "閉じる",
        html: banner({ id: "closable", type: "info-1", style: "color-chip" }),
        note: "このページでは、閉じても1秒ほどで戻ります。",
      },
    ],
    attrs: [
      ["data-type", Object.keys(bannerTypes), "種類。info-1は紫、info-2は灰色"],
      ["data-style", ["standard", "color-chip"], "color-chipは左に帯が付く"],
      ["hidden", [], "閉じた状態。スクリプトを使わずに付けると、薄くなって消える"],
      ["dads-notification-banner__actions", [], "ボタンを並べる場所。中のボタンは種類に合わせた色になる"],
      ["dads-notification-banner__mobile-close", [], "狭い画面用の、アイコンだけの閉じるボタン。__close のすぐ後ろに並べると、幅48rem未満ではこちらだけが出る"],
    ],
    scripts: ["notification-banner.js"],
    scriptNote: "「閉じる」を使うときは、CSSのほかに次のファイルを読み込みます。自分のコードから閉じるときは、このファイルの closeNotificationBanner(要素) を呼びます。",
  },
  {
    id: "radio",
    name: "ラジオボタン",
    cls: "dads-radio",
    cat: "選択",
    lead: "選択肢から1つだけ選ぶときに使います。",
    tile: () => `<div role="radiogroup" aria-label="支払い方法">\n${radio("t-pay", { label: "クレジットカード", on: true })}\n${radio("t-pay", { label: "銀行振込" })}\n</div>`,
    controls: [seg("size", "サイズ", sizes, "md"), toggle("error", "エラー"), toggle("off", "無効にする")],
    render: (s, id = "") =>
      group({ id: `${id}pay`, label: "支払い方法", size: s.size, mark: required, error: when(s.error, "＊支払い方法を選んでください。"), items: ["クレジットカード", "銀行振込"].map((label, i) => radio(`${id}pay`, { ...s, label, on: !s.error && i === 0 })) }),
    motion: [
      { name: "選んだとき", dur: ["slow", 1], ease: "bounce", note: "中の丸が弾みながら出る", play: "click", on: "input:not(:checked)" },
      { name: "押している間", dur: ["fast", 1], ease: "bounce", note: "0.82倍に縮む", play: "press", on: ".dads-radio" },
      { name: "離したとき", dur: ["slow", 1], ease: "out", note: "外側に輪が8px広がる", play: "release", on: ".dads-radio" },
    ],
    examples: [
      { title: "補足を付ける", html: group({ id: "ship", label: "配送方法", support: "お急ぎ便は送料が500円かかります。", items: ["通常", "お急ぎ便", "店舗で受け取る"].map((label, i) => radio("ship", { label, on: i === 0 })) }) },
      { title: "サイズ", html: sizes.map((size) => radio("size", { label: size, size, on: size === "md" })).join("\n") },
    ],
    attrs: [
      ["data-size", sizes, "サイズ"],
      ["name", [], "同じグループの選択肢に、同じ名前を付ける"],
      ["checked", [], "最初から選んでおく"],
      ["aria-invalid", ["true"], "エラーの色にする"],
      ["disabled", [], "無効にする"],
    ],
  },
  {
    id: "textarea",
    name: "テキストエリア",
    cls: "dads-textarea",
    cat: "入力",
    words: "複数行 文字数 カウンター フォーム",
    lead: "複数行の文章を入力する欄です。文字数カウンターを付けられます。",
    tile: () => field({ id: "t-memo", label: "お問い合わせ内容", control: textarea({ id: "t-memo", max: 30 }).replace('rows="4"', 'rows="2"') }),
    controls: [seg("state", "状態", states, ""), toggle("counter", "文字数カウンター", true)],
    render: (s, id = "") =>
      field({ id: `${id}memo`, label: "お問い合わせ内容", mark: s.state === "readonly" ? locked : required, control: textarea({ id: `${id}memo`, state: s.state, max: s.counter ? 100 : 0, value: ["readonly", "disabled"].includes(s.state) ? "届いた商品のサイズが違いました。" : "", error: when(s.state === "error", errors.memo) }) }),
    motion: [{ ...focusMotion, on: "textarea" }, shakeMotion].map((m) => ({ ...m, state: { ...m.state, counter: false } })),
    examples: [{ title: "文字数の上限を超えたとき", html: field({ id: "over", label: "自己紹介", control: textarea({ id: "over", max: 20, value: "東京でフロントエンドの開発をしています。最近は明朝体が好きです。" }) }) }],
    scripts: ["textarea-counter.js"],
    scriptNote: "文字数カウンターを使うときだけ読み込みます。",
    attrs: [
      ["aria-invalid", ["true"], "エラーの色にする。付いたときに揺れる"],
      ["readonly", [], "読み取り専用。枠が破線になる"],
      ["disabled", [], "無効にする"],
      ["dads-textarea-counter", [], "文字数カウンター。for に入力欄のid、max に上限を書く"],
      ["dads-textarea__error-text", [], "エラーの文に付けるクラス"],
    ],
  },
  {
    id: "chip-label",
    name: "チップラベル",
    cls: "dads-chip-label",
    cat: "表示",
    words: "タグ バッジ",
    lead: "状態や分類を示す小さなラベルです。ボタンとしては使いません。",
    tile: () => `<div class="lav-stagger chips">\n${[chip("filled-2", "purple", "新着"), chip("filled-1", "yellow", "下書き"), chip("filled-1", "green", "公開中"), chip("outlined", "red", "期限切れ")].join("\n")}\n</div>`,
    controls: [
      seg("style", "スタイル", ["text", "outlined", "filled-1", "filled-2"], "filled-1"),
      pick("color", "色", chipColors, "purple"),
      text("text", "ラベル", "公開中"),
      toggle("icon", "アイコン"),
    ],
    render: (s) => chip(s.style, s.color, s.text, when(s.icon, checkIcon("dads-chip-label__icon"))),
    motion: [],
    examples: ["filled-1", "filled-2", "outlined", "text"].map((style) => ({ title: style, html: chipColors.map((color) => chip(style, color, color)).join("\n") })),
    attrs: [
      ["data-style", ["text", "outlined", "filled-1", "filled-2"], "スタイル"],
      ["data-color", chipColors, "色。purpleはlavの紫で、ほかはDADSの色"],
      ["dads-chip-label__icon", [], "アイコンに付けるクラス"],
    ],
  },
  {
    id: "select",
    name: "セレクトボックス",
    cls: "dads-select",
    cat: "選択",
    words: "プルダウン ドロップダウン フォーム",
    lead: "選択肢の中から1つ選ぶ欄です。パソコンのChromeやEdgeでは、開いた一覧もlavの見た目になります。",
    tile: () => select({ id: "t-pref", options: prefectures, extra: ' aria-label="都道府県"' }),
    controls: [seg("size", "サイズ", sizes, "md"), seg("state", "状態", states.filter(([s]) => s !== "readonly"), "")],
    render: (s, id = "") =>
      field({ id: `${id}pref`, label: "都道府県", size: s.size, mark: required, control: select({ id: `${id}pref`, size: s.size, state: s.state, options: prefectures, error: when(s.state === "error", errors.pref) }) }),
    motion: [
      { name: "開いたとき", dur: ["slow", 1], ease: "spring", note: "矢印が裏返り、一覧が10px上から出る", play: "open", on: "select" },
      { ...focusMotion, on: "select" },
      shakeMotion,
    ],
    examples: [
      {
        title: "選択肢をまとめる",
        html: field({
          id: "area",
          label: "お住まいの地域",
          control: select({ id: "area", options: ["東京都"] }).replace(
            "<option>東京都</option>",
            indent('<optgroup label="関東">\n  <option>東京都</option>\n  <option>神奈川県</option>\n</optgroup>\n<optgroup label="関西">\n  <option>大阪府</option>\n  <option>京都府</option>\n</optgroup>', 6),
          ),
        }),
      },
      { title: "サイズ", html: sizes.map((size) => select({ id: `size-${size}`, size, options: prefectures, extra: ` aria-label="${size}"` })).join("\n") },
    ],
    attrs: [
      ["data-size", sizes, "高さ。56px、48px、40px"],
      ["aria-invalid", ["true"], "エラーの色にする。付いたときに揺れる"],
      ["disabled", [], "無効にする"],
      ["dads-select__chevron", [], "矢印のアイコンに付けるクラス。selectのすぐ後に置く"],
      ["dads-select__error-text", [], "エラーの文に付けるクラス"],
    ],
  },
  {
    id: "form-control-label",
    name: "フォームコントロールラベル",
    cls: "dads-form-control-label",
    cat: "入力",
    words: "ラベル 必須 任意 エラー フォーム",
    lead: "入力欄に、ラベル、必須の表示、補足、エラーを付けます。",
    tile: () => field({ id: "t-zip", label: "郵便番号", mark: required, support: "ハイフンなしの7桁", control: textInput({ id: "t-zip", extra: ' inputmode="numeric" autocomplete="off" aria-describedby="t-zip-support"' }) }),
    controls: [
      seg("size", "サイズ", sizes, "md"),
      seg("mark", "表示", [["required", "必須"], ["optional", "任意"], ["", "なし"]], "required"),
      seg("direction", "ラベルの位置", [["", "上"], ["horizontal", "左"]], ""),
      toggle("support", "補足", true),
    ],
    render: (s, id = "") =>
      field({ id: `${id}zip`, label: "郵便番号", size: s.size, direction: s.direction, mark: { required, optional }[s.mark], support: when(s.support, "ハイフンなしの7桁"), control: textInput({ id: `${id}zip`, size: s.size, extra: ` inputmode="numeric"${when(s.support, ` aria-describedby="${id}zip-support"`)}` }) }),
    motion: [],
    examples: [
      { title: "複数の選択肢に付ける", html: group({ id: "time", label: "希望の時間帯", mark: optional, support: "あとから変更できます。", items: ["午前", "午後"].map((label) => checkbox({ label })) }) },
      { title: "編集できない項目", html: field({ id: "member", label: "会員番号", mark: locked, control: textInput({ id: "member", state: "readonly", value: "0012-3456" }) }) },
    ],
    attrs: [
      ["data-size", sizes, "ラベルの大きさ"],
      ["data-direction", ["horizontal"], "幅48rem以上で、ラベルを左に置く"],
      ["data-required", ["true"], "必須の表示を赤にする。requirement のクラスと一緒に付ける"],
      ["dads-form-control-label__status", [], "「編集不可」などの表示に付けるクラス"],
      ["dads-form-control-label__error-text", [], "選択肢のグループのエラーに付けるクラス"],
    ],
  },
  {
    id: "link",
    name: "リンク",
    cls: "dads-link",
    cat: "操作",
    lead: "別のページやファイルへの移動に使います。",
    tile: () => '<a class="dads-link" href="#">変更履歴を見る</a>',
    controls: [text("text", "ラベル", "変更履歴を見る"), toggle("tab", "新しいタブで開く")],
    render: (s) =>
      s.tab
        ? `<a class="dads-link" href="#" target="_blank">\n  ${esc(s.text)}\n  ${indent(newTabIcon("dads-link__icon"), 2)}\n</a>`
        : `<a class="dads-link" href="#">${esc(s.text)}</a>`,
    motion: [
      { name: "ホバー", dur: ["base", 1.6], ease: "out", note: "2pxの下線が左から引かれる", play: "hover" },
      { name: "アイコン", dur: ["slow", 1], ease: "spring", note: "右上に2px動く", play: "hover", state: { tab: true } },
    ],
    examples: [{ title: "文の中で使う", html: '<p>退会の手続きは、<a class="dads-link" href="#">アカウントの設定</a>から行えます。データは30日後に消えます。</p>' }],
    attrs: [
      ["class", ["dads-link"], "必須。href のないaタグには効かない"],
      ["dads-link__icon", [], "新しいタブで開くアイコンに付けるクラス"],
    ],
  },
  {
    id: "heading",
    name: "見出し",
    cls: "dads-heading",
    cat: "表示",
    words: "タイトル",
    lead: "大きさは10段階です。左の印と、下線を付けられます。",
    tile: () => heading({ size: "36", chip: true, text: "お知らせ" }),
    controls: [
      pick("size", "サイズ", ["64", "57", "45", "36", "32", "28", "24", "20", "18", "16"], "36"),
      text("text", "文字", "お知らせ"),
      seg("rule", "下線", [["", "なし"], "8", "6", "4", "2"], ""),
      toggle("chip", "左の印", true),
      toggle("shoulder", "上の小さい文字"),
      toggle("icon", "アイコン"),
    ],
    render: (s) => heading(s),
    motion: [
      { name: "左の印", dur: ["slow", 1.2], ease: "bounce", note: "180度回りながら出る", play: "replay" },
      { name: "下線", dur: ["slow", 1.4], ease: "out", note: "左から56px引かれる", play: "replay", state: { chip: false, rule: "6" } },
    ],
    examples: [
      { title: "サイズ", html: ["45", "36", "28", "20", "16"].map((size) => heading({ size, text: `${size}px　お知らせ` })).join("\n") },
      { title: "下線", html: ["8", "4"].map((rule) => heading({ size: "28", rule, text: "お知らせ" })).join("\n") },
      { title: "上の小さい文字", html: heading({ size: "28", chip: true, shoulder: true, text: "お知らせ" }) },
    ],
    attrs: [
      ["data-size", ["64", "57", "45", "36", "32", "28", "24", "20", "18", "16"], "文字の大きさ（px）"],
      ["data-chip", [], "左に印を付ける"],
      ["data-rule", ["8", "6", "4", "2"], "下線の太さ（px）"],
      ["dads-heading__shoulder", [], "上の小さい文字に付けるクラス"],
      ["dads-heading__icon", [], "アイコンを囲むspanに付けるクラス"],
    ],
  },
  {
    id: "accordion",
    name: "アコーディオン",
    cls: "dads-accordion",
    cat: "表示",
    words: "開閉 折りたたみ よくある質問 faq details",
    lead: "見出しを押すと中身が開きます。よくある質問のように、同じ形の項目が並ぶところに使います。",
    tile: () => accordion({ ...question, open: true }),
    controls: [toggle("open", "最初から開く"), toggle("back", "「先頭に戻る」リンク")],
    render: (s, id = "") => accordion({ ...question, ...s, id: `${id}question` }),
    motion: [
      { name: "開くとき", dur: ["slow", 0.7], ease: "out", note: "高さが伸び、中の文が8px上から出る", play: "flip" },
      { name: "閉じるとき", dur: ["slow", 0.7], ease: "out", note: "高さが0まで縮む", play: "flip", state: { open: true } },
      { name: "矢印", dur: ["slow", 1], ease: "spring", note: "180度回り、丸が紫になる", play: "flip" },
    ],
    examples: [
      { title: "並べる", html: questions.map((q, i) => accordion({ ...q, open: i === 0 })).join("\n") },
      { title: "「先頭に戻る」リンク", html: accordion({ ...questions[2], id: "return", open: true, back: true }), note: "中身が長いときに付けます。" },
    ],
    attrs: [
      ["open", [], "開いた状態。detailsに付ける"],
      ["dads-accordion__summary", [], "押すと開閉する見出し。中に h3 などを入れられる"],
      ["dads-accordion__icon", [], "矢印を囲むspanに付けるクラス"],
      ["dads-accordion__content", [], "中身に付けるクラス"],
      ["dads-accordion__back-link", [], "「先頭に戻る」リンク。summaryのidへ移動する"],
    ],
  },
  {
    id: "breadcrumb",
    name: "パンくずナビゲーション",
    cls: "dads-breadcrumb",
    cat: "操作",
    words: "パンくずリスト 現在位置 階層",
    lead: "今のページがサイトのどこにあるかを示します。",
    tile: () => breadcrumb({ id: "t-crumb", pages: ["ホーム", "設定", "通知"], home: true }),
    controls: [
      seg("depth", "階層", ["2", "3", "4"], "3"),
      toggle("home", "ホームのアイコン", true),
      toggle("label", "「現在位置」を表示"),
    ],
    render: (s, id = "") => breadcrumb({ id: `${id}crumb`, home: s.home, label: s.label, pages: [...["ホーム", "設定", "アカウント"].slice(0, s.depth - 1), "通知"] }),
    motion: [
      { name: "ホバー", dur: ["base", 1.6], ease: "out", note: "2pxの下線が左から引かれる", play: "hover", on: ".dads-breadcrumb__link", state: { home: false } },
      { name: "次の矢印", dur: ["slow", 1], ease: "spring", note: "右に3px動き、紫になる", play: "hover", on: ".dads-breadcrumb__link", state: { home: false } },
      { name: "ホームのアイコン", dur: ["slow", 1], ease: "bounce", note: "上に2px動く", play: "hover", on: ".dads-breadcrumb__link" },
    ],
    examples: [
      { title: "「現在位置」を表示する", html: breadcrumb({ id: "with-label", label: true, pages: ["ホーム", "ヘルプ", "支払い方法"] }) },
      { title: "名前が長いとき", html: breadcrumb({ id: "long", home: true, pages: ["ホーム", "ヘルプ", "注文した商品の配送状況を確認する方法", "配送業者の追跡ページで「該当なし」と表示されるとき"] }) },
    ],
    attrs: [
      ["aria-current", ["page"], "今のページに付ける。太字になる"],
      ["dads-breadcrumb__label", [], "「現在位置」を画面に出すときのクラス"],
      ["dads-breadcrumb__link", [], "リンクに付けるクラス"],
      ["dads-breadcrumb__link-icon", [], "ホームのアイコンに付けるクラス"],
      ["dads-breadcrumb__separator", [], "区切りの矢印を囲むspanに付けるクラス"],
    ],
  },
  {
    id: "disclosure",
    name: "ディスクロージャー",
    cls: "dads-disclosure",
    cat: "表示",
    words: "開閉 折りたたみ 補足 details",
    lead: "補足を折りたたんでおき、必要な人だけが開けるようにします。本文やフォームの途中に1つだけ置くときに使います。",
    tile: () => disclosure({ title: "メールが届かないとき", body: "迷惑メールフォルダーを確認してください。" }),
    controls: [toggle("open", "最初から開く"), toggle("back", "「先頭に戻る」リンク")],
    render: (s, id = "") => disclosure({ ...reset, ...s, id: `${id}reset` }),
    motion: [
      { name: "開くとき", dur: ["slow", 0.7], ease: "out", note: "高さが伸び、中の文が出る", play: "flip" },
      { name: "三角のアイコン", dur: ["slow", 1], ease: "spring", note: "180度回り、丸が濃い紫になる", play: "flip" },
      { name: "左の線", dur: ["slow", 1], ease: "out", note: "上から下へ伸びる", play: "flip" },
    ],
    examples: [
      {
        title: "フォームの補足",
        html: `${field({ id: "code", label: "確認コード", support: "メールで届いた6桁の数字", control: textInput({ id: "code", extra: ' inputmode="numeric" autocomplete="one-time-code" aria-describedby="code-support"' }) })}\n${disclosure(reset)}`,
      },
      { title: "「先頭に戻る」リンク", html: disclosure({ ...reset, id: "back", open: true, back: true }), note: "中身が長いときに付けます。" },
    ],
    attrs: [
      ["open", [], "開いた状態。detailsに付ける"],
      ["dads-disclosure__summary", [], "押すと開閉する行に付けるクラス"],
      ["dads-disclosure__icon", [], "三角のアイコンに付けるクラス"],
      ["dads-disclosure__content", [], "中身に付けるクラス"],
      ["dads-disclosure__back-link", [], "「先頭に戻る」リンク。summaryのidへ移動する"],
    ],
  },
  {
    id: "notice-block",
    name: "注釈ブロック",
    cls: "dads-notice-block",
    cat: "表示",
    words: "補足 注意 囲み ノーティスブロック",
    lead: "本文に添える補足や注意を囲んで示します。処理の結果を知らせるときは、ノティフィケーションバナーを使います。",
    tile: () => notice({ style: "fill-solid", color: "light-blue", title: receipt.title, body: "<p>発行後は変更できません。</p>" }),
    controls: [
      pick("style", "スタイル", noticeStyles, "fill-solid"),
      seg("color", "色", ["gray", "light-blue"], "light-blue"),
      toggle("title", "タイトル", true),
      toggle("label", "チップラベル"),
    ],
    render: (s) => notice({ style: s.style, color: s.color, title: when(s.title, receipt.title), label: when(s.label, "注意"), body: receipt.body }),
    motion: [{ name: "左の帯", dur: ["slow", 1.2], ease: "out", note: "上から下へ伸びる。border-solidとfill-solidだけ", play: "replay" }],
    examples: [
      ...noticeStyles.map((style) => ({ title: style, html: ["gray", "light-blue"].map((color) => notice({ style, color, ...receipt })).join("\n") })),
      { title: "ディスクロージャーを入れる", html: notice({ style: "border-solid", color: "light-blue", body: disclosure(reset) }) },
    ],
    attrs: [
      ["data-style", noticeStyles, "スタイル。solidは左に帯が付く"],
      ["data-color", ["gray", "light-blue"], "色。light-blueは、lavでは紫になる"],
      ["dads-notice-block__header", [], "タイトルに付けるクラス。h3 などの見出しにも使える"],
      ["dads-notice-block__body", [], "本文に付けるクラス"],
    ],
  },
  {
    id: "resource-list",
    name: "リソースリスト",
    cls: "dads-resource-list",
    cat: "表示",
    words: "一覧 ファイル 行",
    lead: "ファイルやページなどを、1行に1件ずつ並べます。行を押せるようにしたり、チェックボックスを付けたりできます。",
    tile: () => resource({ ...files[0], id: "t-file" }),
    controls: [
      seg("style", "スタイル", ["list", "frame"], "frame"),
      seg("kind", "種類", [["link", "リンク"], ["checkbox", "チェック"], ["", "なし"]], "link"),
      toggle("whole", "行全体を押せる", true),
      toggle("action", "メニューボタン", true),
    ],
    render: (s, id = "") => resource({ ...files[0], ...s, id: `${id}file` }),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "frameは3px上がって影が付く", play: "hover", on: ".dads-resource-list__body", state: { action: false } },
      { name: "アイコン", dur: ["slow", 1], ease: "bounce", note: "ホバーで1.15倍になる", play: "hover", on: ".dads-resource-list__body", state: { action: false, style: "list" } },
      { name: "選んだとき", dur: ["base", 1], ease: "out", note: "背景と枠線が紫になる", play: "click", on: "input", state: { action: false, kind: "checkbox" } },
    ],
    examples: [
      { title: "並べる", html: resources({ id: "files", style: "list" }) },
      { title: "チェックボックスで選ぶ", html: resources({ id: "picks", kind: "checkbox" }) },
      { title: "選べない項目", html: resource({ ...files[1], id: "locked", kind: "checkbox", off: true }) },
      { title: "タイトルだけをリンクにする", html: resource({ ...files[0], id: "inline", style: "list", whole: false, action: true }) },
    ],
    attrs: [
      ["data-style", ["list", "frame"], "listは下線で区切り、frameは枠で囲む"],
      ["data-interaction", ["whole"], "行のどこを押しても、チェックボックスやラジオボタンを選べる"],
      ["dads-resource-list__body", [], "行の中身。aタグにすると、行全体がリンクになる"],
      ["dads-resource-list__label", [], "タイトルの上の小さい文字に付けるクラス"],
      ["dads-resource-list__support", [], "タイトルの下の補足に付けるクラス"],
      ["dads-resource-list__sub", [], "右端の補足に付けるクラス"],
      ["dads-resource-list__action-button", [], "行の右に置くアイコンボタンに付けるクラス"],
    ],
  },
  {
    id: "combobox-select",
    name: "コンボボックス",
    cls: "dads-combobox-select",
    cat: "選択",
    words: "選択支援 検索 絞り込み 複数選択 セレクトボックス フォーム",
    lead: "文字を入力して、選択肢を絞り込める欄です。選択肢が多いときや、複数選ぶときに使います。",
    tile: () => combobox({ id: "t-area", extra: ' aria-label="都道府県"' }),
    controls: [
      seg("size", "サイズ", sizes, "md"),
      seg("state", "状態", states.filter(([s]) => s !== "readonly"), ""),
      toggle("multiple", "複数選ぶ"),
      toggle("tools", "選択解除と並び替え"),
    ],
    render: (s, id = "") => field({ id: `${id}area`, label: "都道府県", size: s.size, mark: required, control: combobox({ ...s, id: `${id}area` }) }),
    motion: [
      { name: "開いたとき", dur: ["slow", 1], ease: "spring", note: "面が0.96倍から広がり、矢印が180度回る", play: "expand", on: ".dads-combobox-select__trigger" },
      { ...focusMotion, on: ".dads-combobox-select__trigger" },
      shakeMotion,
    ],
    examples: [
      { title: "複数選ぶ", html: field({ id: "areas", label: "配送する地域", mark: optional, control: combobox({ id: "areas", multiple: true, tools: true, options: areas.replace('value="東京都"', 'value="東京都" selected').replace('value="大阪府"', 'value="大阪府" selected') }) }) },
      {
        title: "選択肢をまとめる",
        html: field({
          id: "expense",
          label: "勘定科目",
          control: combobox({
            id: "expense",
            options: '<optgroup label="旅費交通費">\n  <option value="train">電車・バス</option>\n  <option value="taxi">タクシー</option>\n  <option value="hotel">宿泊費</option>\n</optgroup>\n<optgroup label="通信費">\n  <option value="phone">電話</option>\n  <option value="internet">インターネット</option>\n</optgroup>',
          }),
        }),
      },
    ],
    scripts: ["combobox-select.js"],
    scriptNote: "動かすには、CSSのほかに次のファイルを読み込みます。読み込む前は、中の select がそのまま使えます。",
    attrs: [
      ["data-size", sizes, "高さ。56px、48px、44px。select、ボタン、開いた面、検索欄に同じ値を付ける"],
      ["multiple", [], "selectに付ける。複数選べるようになる"],
      ["data-sub-label", [], "optionに付ける。選択肢の横に出す補足"],
      ["data-sort-key", [], "optionに付けるふりがな。検索と並び替えに使う"],
      ["default-sort", ["asc", "desc"], "dads-combobox-selectに付ける。最初の並び順"],
      ["data-label-placeholder", [], "dads-combobox-selectに付ける。未選択のときの文字"],
      ["aria-invalid", ["true"], "selectに付ける。エラーの色になり、揺れる"],
      ["disabled", [], "selectに付ける。無効にする"],
    ],
  },
  {
    id: "tab",
    name: "タブ",
    cls: "dads-tab",
    cat: "表示",
    words: "切り替え パネル",
    lead: "同じ場所に出す内容を切り替えます。並べて比べる必要がない内容を分けるときに使います。",
    tile: () => tab({ id: "t-tab", aria: true, panels: [["料金", "月額800円です。"], ["支払い", "カードと口座振替に対応しています。"], ["解約", "いつでも解約できます。"]] }),
    controls: [
      seg("position", "タブの位置", positions, "top"),
      seg("keys", "移動に使うキー", [["tab", "Tab"], ["arrow", "矢印"]], "tab"),
    ],
    render: (s, id = "") => tab({ id: `${id}plan`, position: s.position, aria: s.keys === "arrow" }),
    motion: [
      { name: "選択中の印", dur: ["slow", 0.8], ease: "spring", note: "前のタブから次のタブまで滑る", play: "next", state: { keys: "arrow" } },
      { name: "枠の高さ", dur: ["slow", 0.7], ease: "out", note: "前のパネルの高さから、次のパネルの高さへ変わる", play: "next", state: { keys: "arrow" } },
      { name: "パネルの中身", dur: ["slow", 0.7], ease: "out", note: "移る向きに24px動きながら出る", play: "next", state: { keys: "arrow" } },
    ],
    examples: [
      { title: "左に並べる", html: tab({ id: "left", position: "left" }) },
      { title: "矢印キーで移動する", html: tab({ id: "arrow", aria: true }), note: "タブにフォーカスして、左右の矢印キーを押すと切り替わります。" },
    ],
    scripts: ["tab.js", "tab-aria.js", "tab-motion.js"],
    scriptNote: "Tabキーで移動するタブは tab.js、矢印キーで移動するタブは tab-aria.js で動きます。使うほうだけを読み込みます。tab-motion.js は、印を滑らせて高さをなめらかに変えるスクリプトで、なくても切り替えられます。",
    attrs: [
      ["data-position", positions, "タブの位置。bottomでは、HTMLでもタブをパネルの後に書く"],
      ["aria-current", ["true"], "dads-tabで、最初に開くタブに付ける"],
      ["aria-selected", ["true", "false"], "dads-tab-ariaで、最初に開くタブを true にする"],
      ["data-activation", ["auto", "manual"], "dads-tab-ariaに付ける。manualでは、矢印キーで移ったあとEnterで切り替える"],
      ["aria-labelledby", [], "dads-tabで必須。タブ全体の見出しのidを、一覧のulに書く"],
    ],
  },
  {
    id: "table",
    name: "テーブル",
    cls: "dads-table",
    cat: "表示",
    words: "データテーブル 表 並べ替え ソート",
    lead: "項目の多いデータを、行と列に並べます。幅が足りないときは横にスクロールします。",
    tile: () => table({ id: "t-table", dense: true, hover: true, date: false }),
    controls: [
      seg("size", "行の高さ", [["", "標準"], ["dense", "dense"]], ""),
      seg("lines", "罫線", [["bottom", "横だけ"], ["all", "すべて"], ["", "なし"]], "bottom"),
      toggle("stripe", "しま模様"),
      toggle("hover", "ホバーで色を付ける", true),
      toggle("select", "行を選べる"),
    ],
    render: (s, id = "") => table({ ...s, id: `${id}orders`, dense: s.size === "dense" }),
    motion: [
      { name: "行のホバー", dur: ["base", 1], ease: "out", note: "背景が淡い紫になる", play: "hover", on: "tbody tr", state: { size: "dense", date: false, hover: true } },
      { name: "行を選んだとき", dur: ["base", 1], ease: "out", note: "左に4pxの線が伸び、背景が紫になる", play: "click", on: "tbody input", state: { size: "dense", date: false, select: true } },
      { name: "並べ替えたとき", dur: ["slow", 1], ease: "bounce", note: "見出しの矢印が8px動いてはずむ", play: "click", on: ".dads-table__sort-button", state: { size: "dense", date: false, sort: true } },
    ],
    examples: [
      { title: "金額で並べ替える", html: table({ id: "sortable", lines: "all", sort: true }), script: sortScript },
      { title: "行を選ぶ", html: table({ id: "selectable", select: true, on: 1 }) },
      { title: "表題と行の見出し", html: table({ id: "captioned", caption: true, row: true }) },
      { title: "しま模様", html: table({ id: "striped", dense: true, stripe: true, lines: "" }) },
    ],
    scripts: ["scroll-shadow.js"],
    scriptNote: "横にはみ出すテーブルを dads-scroll-shadow で囲むときに読み込みます。続きがあるほうの端に影が付きます。",
    attrs: [
      ["data-size", ["dense"], "行を詰める"],
      ["data-cell-border", ["bottom", "top", "left", "right"], "セルの罫線。値を書かないと四方に付く。表全体のほか、行にも付けられる"],
      ["data-row-stripe", [], "1行おきに色を付ける"],
      ["data-row-hover-highlight", [], "ホバーした行に色を付ける"],
      ["data-selectable", [], "チェックした行に色を付ける"],
      ["data-width", ["full"], "表の幅を、置いた場所いっぱいに広げる"],
      ["aria-sort", ["ascending", "descending"], "並べ替えの向き。見出しのセルに付ける"],
    ],
  },
  {
    id: "modal-dialog",
    name: "モーダルダイアログ",
    cls: "dads-modal-dialog",
    cat: "表示",
    words: "ポップアップ 確認 モーダル dialog",
    lead: "ページの上に重ねて開き、閉じるまでほかの操作を止めます。削除の確認など、先に答えてもらうことがあるときに使います。",
    tile: () => opener({ id: "t-dialog", size: "md", type: "outline" }),
    outside: () => dialog({ id: "t-dialog" }),
    controls: [
      seg("width", "幅", [["", "自動"], ["40rem", "40rem"], ["100%", "100%"]], ""),
      seg("scroll", "スクロール", [["", "outer"], "inner"], ""),
      toggle("long", "長い本文"),
      toggle("close", "閉じるボタン", true),
      toggle("actions", "操作ボタン", true),
    ],
    render: (s, id = "") => (s.only ? opener({ id: `${id}dialog` }) : `${opener({ id: "dialog" })}\n${dialog({ ...s, id: "dialog" })}`),
    motion: [
      { name: "開いたとき", dur: ["slow", 1], ease: "spring", note: "36px下から0.92倍で出て、背景が暗くなる", play: "modal", state: { only: true } },
      { name: "閉じたとき", dur: ["slow", 0.6], ease: "in-out", note: "0.94倍に縮み、24px下がりながら薄くなる", play: "modal", state: { only: true } },
    ],
    examples: [
      { title: "見出しとボタンを固定する", html: `${opener({ id: "fixed", type: "outline", size: "md" })}\n${dialog({ id: "fixed", long: true, scroll: "inner", fixed: true, width: "36rem" })}`, note: "本文を dads-modal-dialog__scroll-area で囲むと、本文だけがスクロールします。" },
      {
        title: "JavaScriptで開く",
        html: `${opener({ id: "by-script", type: "outline", size: "md", script: true })}\n${dialog({ id: "by-script" })}`,
        script: `import { closeDialog } from "./src/components/dialog-motion.js";

const dialog = document.querySelector("#by-script");
document.querySelector("#by-script-open").addEventListener("click", () => dialog.showModal());
for (const button of dialog.querySelectorAll('[command="close"]')) button.addEventListener("click", () => closeDialog(dialog));`,
        note: "command と commandfor に対応していないブラウザでも動きます。",
      },
      {
        title: "開いている間、後ろのページを固定する",
        code: "html {\n  scrollbar-gutter: stable;\n}\nhtml:has(:modal) {\n  overflow: clip;\n  scrollbar-gutter: auto;\n}\nbody:has(:modal) {\n  overflow: auto;\n  scrollbar-gutter: stable;\n}",
        note: "このCSSは lav.css に入っていないので、使う側で足します。",
      },
    ],
    scripts: ["dialog-motion.js"],
    scriptNote: "iPhoneのSafariでも、閉じる動きを見せるためのスクリプトです。なくても開閉できます。自分のコードから閉じるときは、dialog.close() の代わりに closeDialog(dialog) を呼びます。",
    attrs: [
      ["command", ["show-modal", "close"], "ボタンに付ける。開くか閉じるかを選ぶ"],
      ["commandfor", [], "ボタンに付ける。dialogのidを書く"],
      ["data-scroll", ["outer", "inner"], "outerは画面ごと、innerは枠の中だけがスクロールする"],
      ["--modal-dialog-width", [], "幅を決めるCSS変数。最小は30rem"],
      ["autofocus", [], "見出しに付ける。開いた直後に、読み上げが見出しから始まる"],
      ["dads-modal-dialog__scroll-area", [], "innerのとき、スクロールさせる部分を囲む"],
    ],
  },
  {
    id: "step-navigation",
    name: "ステップ表示",
    cls: "dads-step-navigation",
    cat: "表示",
    words: "ステッパー 進み具合 手順 stepper",
    lead: "申し込みや購入など、順番に進む手続きで、今どこにいるかを示します。",
    tile: () => steps({ items: orderSteps(2).slice(0, 3), now: 2, size: "small" }),
    controls: [
      seg("now", "今のステップ", ["1", "2", "3", "4"], "3"),
      seg("orientation", "向き", [["horizontal", "横"], ["vertical", "縦"]], "horizontal"),
      seg("size", "サイズ", ["normal", "small"], "normal"),
      toggle("text", "説明"),
      toggle("link", "リンク"),
    ],
    render: (s) => steps({ items: orderSteps(Number(s.now), s.text), now: Number(s.now), orientation: s.orientation, size: s.size, link: s.link }),
    motion: [
      { name: "表示したとき", dur: ["slow", 1], ease: "spring", note: "済みの印が手前から260msずつ遅れて出て、線が紫で埋まる", play: "replay", state: { orientation: "vertical", size: "small" } },
      { name: "今のステップの輪", dur: ["slow", 2], ease: "out", note: "番号の外側の輪が、1.6倍まで広がって消える。2回くり返す", play: "replay", state: { now: "2", orientation: "vertical", size: "small" } },
      { name: "リンクのホバー", dur: ["slow", 1], ease: "bounce", note: "番号が1.08倍になる", play: "hover", on: "a", state: { orientation: "vertical", size: "small", link: true } },
    ],
    examples: [
      { title: "状態", html: steps({ size: "small", items: [["入力", "done"], ["本人確認", "completed-1"], ["審査", "completed-2"], ["住所", "editing"], ["口座", "error"], ["紹介者", "skipped"], ["確認", "reached"], ["完了"]] }), note: "左から done、completed-1、completed-2、editing、error、skipped、reached、指定なしです。" },
      { title: "縦に並べて説明を付ける", html: steps({ items: orderSteps(3, true), now: 3, orientation: "vertical" }) },
      { title: "前のステップへ戻れるようにする", html: steps({ items: orderSteps(3), now: 3, orientation: "vertical", size: "small", link: true }), note: "進んだステップだけをリンクにします。" },
    ],
    attrs: [
      ["data-orientation", ["horizontal", "vertical"], "並べる向き"],
      ["data-size", ["normal", "small"], "サイズ"],
      ["data-state", ["reached", "done", "completed-1", "completed-2", "editing", "error", "skipped"], "ステップの状態。まだ進んでいないステップには付けない"],
      ["aria-current", ["true"], "今のステップに付ける"],
      ["data-first", [], "最初のステップに付ける。手前の線が消える"],
      ["data-last", [], "最後のステップに付ける。後ろの線が消える"],
    ],
  },
  {
    id: "menu-list",
    name: "メニューリスト",
    cls: "dads-menu-list",
    cat: "操作",
    words: "ナビゲーション サイドメニュー 子メニュー",
    lead: "メニューの項目を縦に並べます。子メニューを付けて開閉できます。",
    tile: () => menuList({ icons: true, children: false }),
    controls: [
      seg("type", "種類", ["standard", "box"], "standard"),
      seg("size", "サイズ", ["regular", "small"], "regular"),
      seg("current", "今いる項目", ["ホーム", "領収書", "お知らせ"], "ホーム"),
      toggle("icons", "アイコン", true),
      toggle("open", "子メニューを開いておく", true),
    ],
    render: (s) => menuList(s),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "アイコンと文字が4px右へ寄り、背景が淡い紫になる", play: "hover", on: ".dads-menu-list > ul > li:last-child > a", state: { open: false } },
      { name: "子メニューの開閉", dur: ["slow", 0.7], ease: "out", note: "高さが変わり、右の矢印が180度回る", play: "expand", on: "button", state: { open: false } },
      { name: "今いる項目の印", dur: ["slow", 1], ease: "spring", note: "左の4pxの棒が上から伸びる", play: "replay", state: { open: false } },
    ],
    examples: [
      { title: "見出しを付ける", html: menuList({ title: "マイページ", children: false }) },
      { title: "box", html: menuList({ type: "box", current: "領収書", open: true }), note: "項目の背景が、置いた場所の端まで広がります。" },
    ],
    scripts: ["menu-list.js"],
    scriptNote: "子メニューを開閉するときに読み込みます。ボタンのすぐ後ろに子メニューの ul を置き、閉じておくときは hidden を付けます。",
    attrs: [
      ["data-type", ["standard", "box"], "項目の形。standardは角丸、boxは端まで広がる四角"],
      ["data-size", ["regular", "small"], "項目と見出しのサイズ"],
      ["data-current", [], "今いる項目に付ける。aria-current=\"page\" も書く"],
      ["aria-expanded", ["true", "false"], "子メニューを開閉するボタンに付ける"],
      ["data-expanded", [], "開いているボタンに付ける。menu-list.js が切り替える"],
      ["--menu-list-indentation", [], "子メニューの字下げの段数を決めるCSS変数"],
    ],
  },
  {
    id: "drawer",
    name: "ドロワー",
    cls: "dads-drawer",
    cat: "操作",
    words: "引き出し サイドメニュー ハンバーガーメニュー dialog",
    lead: "画面の左右の端から開くメニューです。狭い画面でメニューをしまっておくときに使います。",
    tile: () => drawerOpener("t-drawer"),
    outside: () => drawer({ id: "t-drawer" }),
    controls: [seg("placement", "開く側", [["left", "左"], ["right", "右"]], "left")],
    render: (s) => (s.only ? drawerOpener("drawer") : `${drawerOpener("drawer")}\n${drawer({ id: "drawer", placement: s.placement })}`),
    motion: [
      { name: "開いたとき", dur: ["slow", 0.8], ease: "out", note: "画面の端から滑り込み、背景が暗くなる", play: "modal", state: { only: true } },
      { name: "メニューの項目", dur: ["slow", 0.8], ease: "out", note: "上から45msずつ遅れて、24px滑り込む", play: "modal", state: { only: true } },
      { name: "閉じたとき", dur: ["slow", 0.7], ease: "in-out", note: "開いた側の端へ戻る", play: "modal", state: { only: true } },
    ],
    examples: [{ title: "右から開く", html: `${drawerOpener("right-drawer")}\n${drawer({ id: "right-drawer", placement: "right" })}` }],
    scripts: ["dialog-motion.js"],
    scriptNote: "iPhoneのSafariでも、閉じる動きを見せるためのスクリプトです。なくても開閉できます。自分のコードから閉じるときは、dialog.close() の代わりに closeDialog(dialog) を呼びます。",
    attrs: [
      ["data-placement", ["left", "right"], "開く側"],
      ["command", ["show-modal", "close"], "ボタンに付ける。開くか閉じるかを選ぶ"],
      ["commandfor", [], "ボタンに付ける。dialogのidを書く"],
      ["aria-labelledby", [], "必須。見出しのidを書く。見出しは dads-u-visually-hidden で隠せる"],
    ],
  },
  {
    id: "hamburger-menu-button",
    name: "ハンバーガーメニューボタン",
    cls: "dads-hamburger-menu-button",
    cat: "操作",
    words: "三本線 メニュー dads-hamburger-menu-icon-button",
    lead: "ドロワーなどのメニューを開閉するボタンです。",
    tile: () => `${hamburger({})}\n${hamburger({ close: true, attrs: ' command="close"' })}`,
    controls: [seg("kind", "種類", [["open", "開く"], ["close", "閉じる"], ["icon", "アイコンだけ"]], "open")],
    render: (s) => (s.kind === "icon" ? hamburgerIcon : hamburger(s.kind === "close" ? { close: true, attrs: ' command="close" commandfor="menu"' } : {})),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "bounce", note: "三本線が1.15倍になり、背景が淡い紫になる", play: "hover" },
      { name: "閉じるボタンのホバー", dur: ["slow", 1], ease: "spring", note: "×印が90度回る", play: "hover", state: { kind: "close" } },
      { name: "押したとき", dur: ["slow", 1], ease: "bounce", note: "0.92倍に縮む", play: "press" },
    ],
    examples: [
      { title: "文字付き", html: `${hamburger({})}\n${hamburger({ close: true, attrs: ' command="close" commandfor="menu"' })}`, note: "×印が回るのは、command=\"close\" を付けたボタンだけです。" },
      { title: "アイコンだけ", html: hamburgerIcon, note: "幅の狭い画面で使います。" },
    ],
    attrs: [
      ["class", ["dads-hamburger-menu-button", "dads-hamburger-menu-icon-button"], "文字付きか、アイコンだけか"],
      ["command", ["show-modal", "close"], "開くか閉じるかを選ぶ"],
      ["commandfor", [], "開閉するドロワーのidを書く"],
    ],
  },
  {
    id: "search-box",
    name: "検索ボックス",
    cls: "dads-search-box",
    cat: "入力",
    words: "サーチ 虫めがね 詳細検索 フォーム",
    lead: "検索する言葉の入力欄と、検索ボタンをまとめたものです。検索対象の選択欄や、詳細検索を付けられます。",
    tile: () => searchBox({ id: "t-search", scope: false, size: "md" }),
    controls: [
      seg("size", "サイズ", sizes, "lg"),
      toggle("scope", "検索対象の選択欄", true),
      toggle("detail", "詳細検索"),
    ],
    render: (s, id = "") => searchBox({ ...s, id: `${id}search` }),
    motion: [
      { name: "フォーカスしたとき", dur: ["slow", 1.2], ease: "out", note: "虫めがねが小さく1周し、枠の外側に輪が5px広がる", play: "focus", on: "input[type=search]", state: { scope: false, size: "md" } },
      { name: "詳細検索を開いたとき", dur: ["slow", 0.7], ease: "out", note: "高さが伸び、右の検索ボタンが0.8倍になって消える", play: "flip", on: "details", state: { scope: false, size: "md", detail: true } },
    ],
    examples: [
      { title: "入力欄だけ", html: searchBox({ id: "simple", scope: false }) },
      { title: "詳細検索を付ける", html: searchBox({ id: "detailed", scope: false, detail: true, open: true }), note: "開いている間は、詳細検索の中の検索ボタンを使います。" },
    ],
    attrs: [
      ["data-size", sizes, "サイズ。検索ボタンにも同じ値を書く。smでは「検索対象」の文字が隠れる"],
      ["dads-search-box__select", [], "検索対象の選択欄。要らなければ書かない"],
      ["dads-search-box__detail", [], "詳細検索。dads-disclosure と一緒に details に付ける"],
      ["dads-search-box__detail-actions", [], "詳細検索の中のボタンを囲む"],
    ],
  },
  {
    id: "page-navigation",
    name: "ページナビゲーション",
    cls: "dads-page-navigation",
    cat: "操作",
    words: "ページネーション ページャー 前へ 次へ pagination",
    lead: "複数のページに分かれた一覧で、前後のページへ移動します。",
    tile: () => pageNavigation({}),
    controls: [
      seg("kind", "種類", [["arrow", "矢印だけ"], "text", "outline"], "arrow"),
      seg("size", "サイズ", ["lg", "md", "sm", "xs"], "lg"),
      seg("now", "今のページ", [["1", "最初"], ["5", "途中"], ["10", "最後"]], "5"),
    ],
    render: (s) => pageNavigation({ ...s, now: Number(s.now) }),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "矢印が進む向きへ3px出て、ボタンが1.08倍になる", play: "hover", on: '[data-control="next"]' },
      { name: "押したとき", dur: ["fast", 1], ease: "bounce", note: "矢印が6px出て、ボタンが0.9倍に縮む", play: "press", on: '[data-control="next"]' },
      { name: "数字が変わったとき", dur: ["slow", 0.7], ease: "spring", note: "進んだ向きから14px滑り込む", play: "click", on: '[data-control="next"]' },
    ],
    examples: [
      { title: "最初のページ", html: pageNavigation({ kind: "text", size: "md", now: 1 }), note: "前のページがないときは、前へのボタンを置きません。" },
      {
        title: "ページを切り替える",
        html: pageNavigation({ id: "pages", kind: "outline", size: "md" }),
        script: `const pages = document.querySelector("#pages");
const counter = pages.querySelector(".dads-page-navigation__counter");
let page = 5;

pages.addEventListener("click", (e) => {
  const button = e.target.closest("[data-control]");
  if (!button) return;
  page = Math.min(10, Math.max(1, page + (button.dataset.control === "next" ? 1 : -1)));
  counter.textContent = \`\${page} / 10\`;
});`,
      },
    ],
    scripts: ["page-navigation-motion.js"],
    scriptNote: "数字を書き換えたときに、進んだ向きから滑り込ませるスクリプトです。なくても使えます。ページの切り替えは、使う側で書きます。",
    attrs: [
      ["data-control", ["prev", "next"], "前へのボタンか、次へのボタンか"],
      ["data-size", ["lg", "md", "sm", "xs"], "サイズ。小さくしても、押せる範囲は44px"],
      ["dads-page-navigation__arrow-button", [], "矢印だけのボタンに付けるクラス。文字を付けるときは dads-button を使う"],
      ["dads-page-navigation__counter", [], "ページの数字に付けるクラス"],
    ],
  },
  {
    id: "progress-indicator",
    name: "プログレスインジケーター",
    cls: "dads-progress-indicator",
    cat: "表示",
    words: "ローディング 読み込み中 スピナー プログレスバー",
    lead: "読み込みや送信の途中であることを示します。進み具合がわかるときは、値を付けられます。",
    tile: () => progress({ value: "35" }),
    controls: [
      seg("shape", "形", [["circle", "円"], ["line", "横棒"]], "circle"),
      seg("type", "並べ方", [["stacked", "縦"], ["inlined", "横"], ["stacked-underlay", "面の上"]], "stacked"),
      seg("value", "値", [["", "なし"], ["35", "35"], ["70", "70"], ["100", "100"]], "35"),
      toggle("active", "表示する", true),
    ],
    render: (s) => progress(s),
    motion: [
      { name: "値が変わったとき", dur: ["slow", 1], ease: "out", note: "線が新しい値まで伸びる", play: "grow" },
      { name: "100%になったとき", dur: ["slow", 1.6], ease: "out", note: "線が届いてから、円が1.14倍までふくらんで戻る", play: "finish" },
      { name: "表示したとき", dur: ["slow", 1], ease: "spring", note: "0.85倍からふくらんで出る", play: "appear" },
    ],
    examples: [
      { title: "進み具合がわからないとき", html: `${progress({})}\n${progress({ shape: "line" })}`, note: "value を書かないと、同じ動きをくり返します。" },
      { title: "文の横に置く", html: progress({ type: "inlined", label: "送信中" }) },
      {
        title: "JavaScriptで進める",
        html: `<button id="upload-start" class="dads-button" type="button" data-type="outline" data-size="md">始める</button>\n${progress({ id: "upload", shape: "line", value: "0", label: "アップロード中", active: false }).replace('intent="passive"', 'intent="explicit"')}`,
        script: `const upload = document.querySelector("#upload");
let timer = 0;

document.querySelector("#upload-start").addEventListener("click", () => {
  clearInterval(timer);
  upload.value = 0;
  upload.start();
  timer = setInterval(() => {
    upload.value = Math.min(100, upload.value + 20);
    if (upload.value < 100) return;
    clearInterval(timer);
    timer = setTimeout(() => upload.stop(), 1500);
  }, 700);
});`,
      },
    ],
    scripts: ["progress-indicator.js"],
    attrs: [
      ["intent", ["explicit", "passive"], "必須。explicitは、始まりと終わりを読み上げに伝える"],
      ["active", [], "付けている間だけ表示する"],
      ["value", [], "進み具合。0から100まで。書かないと、同じ動きをくり返す"],
      ["data-type", ["stacked", "inlined", "stacked-underlay"], "文字を下に置くか、横に置くか、白い面に載せるか"],
      ["announce-interval", [], "読み上げの間隔。単位は秒で、初期値は5"],
      ["data-js-indicator", [], "円か横棒のsvgに付ける"],
      ["data-js-percentage", [], "数字を出す場所に付ける"],
    ],
  },
  {
    id: "calendar",
    name: "カレンダー",
    cls: "dads-calendar",
    cat: "選択",
    words: "日付 月 年 デートピッカー calendar",
    lead: "1か月分の日付を並べ、1日を選べるようにします。入力欄と組み合わせるときは、日付ピッカーを使います。",
    tile: () => calendar(),
    controls: [seg("range", "選べる範囲", [["", "前後1年"], ["set", "期間を指定"]], "")],
    render: (s) => calendar(s.range ? { min: "2027-01-10", max: "2027-03-20" } : {}),
    motion: [
      { name: "月を替えたとき", dur: ["slow", 0.8], ease: "spring", note: "進んだ向きから、日付が1列22msずつ遅れて28px滑り込む", play: "month" },
      { name: "日付を選んだとき", dur: ["slow", 1], ease: "bounce", note: "紫の丸が0.4倍からふくらむ", play: "date" },
      { name: "月のボタンのホバー", dur: ["slow", 1], ease: "spring", note: "矢印が進む向きへ3px動く", play: "hover", on: "[data-js-next-month-button]" },
    ],
    examples: [
      {
        title: "選んだ日付を受け取る",
        html: `${calendar({ id: "visit" })}\n<p>選んだ日付: <output id="visit-date">なし</output></p>`,
        script: `const output = document.querySelector("#visit-date");

document.querySelector("#visit").addEventListener("date-selected", ({ detail }) => {
  output.textContent = detail.date?.toLocaleDateString("ja-JP", { dateStyle: "full" }) ?? "なし";
});`,
        note: "「削除」を押すと、dateがnullになります。",
      },
    ],
    scripts: ["calendar.js", "calendar-motion.js"],
    scriptNote: "calendar.js がないと日付が表示されません。calendar-motion.js は月を替えたときの動きを付けるスクリプトで、なくても使えます。年の選択欄とボタンに、select.css と button.css も使います。",
    attrs: [
      ["min-date", [], "選べる最初の日。YYYY-MM-DDで書く。初期値は1年前の今日"],
      ["max-date", [], "選べる最後の日。YYYY-MM-DDで書く。この日も選べる。min-dateと両方書く"],
      ["date-selected", [], "日付を選んだときと消したときに起きるイベント。detail.date に日付が入る"],
    ],
  },
  {
    id: "date-picker",
    name: "日付ピッカー",
    cls: "dads-date-picker",
    cat: "入力",
    words: "デートピッカー 年月日 生年月日 カレンダー フォーム date",
    lead: "年、月、日を入力する欄です。カレンダーから選ぶボタンも付けられます。",
    tile: () => datePicker({ id: "t-date" }),
    controls: [
      seg("type", "種類", [["consolidated", "1つの枠"], ["separated", "3つの枠"]], "consolidated"),
      seg("size", "サイズ", sizes, "md"),
      seg("state", "状態", states, ""),
      toggle("popup", "カレンダー", true),
    ],
    render: (s, id = "") => dateField({ ...s, id: `${id}date`, value: s.state ? ["2027", s.state === "error" ? "13" : "01", "15"] : [] }),
    motion: [
      { name: "カレンダーを開いたとき", dur: ["slow", 1], ease: "spring", note: "0.9倍から広がり、矢印が180度回る", play: "expand", on: ".dads-date-picker__calendar-button" },
      { name: "カレンダーを閉じたとき", dur: ["base", 1.2], ease: "in-out", note: "0.9倍に縮みながら、10px上へ戻って消える", play: "collapse", on: ".dads-date-picker__calendar-button" },
      { name: "日付を選んだとき", dur: ["slow", 0.8], ease: "spring", note: "年、月、日の順に70msずつ遅れて、10px上から入る", play: "choose" },
    ],
    examples: [
      { title: "生年月日", html: dateField({ id: "birthday", label: "生年月日", type: "separated", popup: false }), note: "何十年も前の日付は、カレンダーから選ぶより入力するほうが早いので、カレンダーを付けていません。" },
      { title: "エラー", html: dateField({ id: "wrong-date", state: "error", popup: false, value: ["2027", "13", "15"] }), note: "日付が正しいかは、使う側で確かめます。" },
    ],
    scripts: ["date-picker.js", "calendar.js", "calendar-motion.js", "date-picker-motion.js"],
    scriptNote: "カレンダーを付けないときは、date-picker.js だけで動きます。date-picker-motion.js は、カレンダーを閉じる動きと、入力欄に日付が入る動きを付けます。画面の右にはみ出すカレンダーを、左へずらす役目もあります。",
    attrs: [
      ["data-type", ["consolidated", "separated"], "年月日を1つの枠にまとめるか、3つに分けるか。分けるときは、中のクラス名も __separated-input などに変える"],
      ["data-size", sizes, "dads-date-picker__controls に付ける"],
      ["data-error", [], "dads-date-picker__inputs に付ける。エラーの色になり、揺れる。各inputには aria-invalid=\"true\" を付ける"],
      ["data-readonly", [], "dads-date-picker__inputs に付ける。各inputには readonly を付ける"],
      ["data-disabled", [], "dads-date-picker__inputs に付ける。各inputには disabled を付ける"],
    ],
  },
  {
    id: "file-upload",
    name: "ファイルアップロード",
    cls: "dads-file-upload",
    cat: "入力",
    words: "添付 画像 書類 ドラッグ ドロップ フォーム upload",
    lead: "ファイルを選ぶか、ドラッグ＆ドロップで追加します。数、大きさ、種類を確かめて、選んだファイルを一覧に出します。",
    tile: () => `<label id="t-file-label" class="dads-u-visually-hidden" for="t-file">添付ファイル</label>\n${fileUpload({ id: "t-file" })}`,
    controls: [
      seg("files", "選んだファイル", [["", "なし"], ["sent", "あり"], ["error", "エラー"]], "sent"),
      toggle("multiple", "複数選ぶ", true),
      toggle("drop", "ドロップする場所", true),
    ],
    render: (s, id = "") => {
      const items = { sent: sentFiles, error: [{ name: "会議の録画.mov", size: "4.2MB", bytes: "4,404,019", error: fileTypeError }, sentFiles[0]] }[s.files] ?? [];
      return fileField({ id: `${id}file`, multiple: s.multiple, drop: s.drop, items: s.multiple ? items : items.slice(0, 1) });
    },
    motion: [
      { name: "ファイルを重ねたとき", dur: ["slow", 1], ease: "spring", note: "枠が1.015倍に広がり、矢印が上下に動く", play: "drag", on: "[data-js-drop-area]", state: { files: "" } },
      { name: "ファイルを足したとき、外したとき", dur: ["slow", 0.7], ease: "out", note: "一覧の高さが伸び、ファイル名が左から16px滑り込む。外すと高さが縮む", play: "attach", on: "dads-file-upload", state: { files: "", drop: false } },
      { name: "エラーになったとき", dur: ["slow", 0.7], ease: "out", note: "ファイル名が左右に揺れ、エラーの文が開く", play: "reject", on: "dads-file-upload", state: { files: "", drop: false } },
    ],
    examples: [
      { title: "画面全体で受け取る", html: fileField({ id: "anywhere", label: "本人確認書類", multiple: false, whole: true }), note: "画面にファイルアップロードが1つだけなら、data-drop-area-size を書かずに、ウィンドウ全体で受け取れます。" },
      { title: "ボタンだけ", html: fileField({ id: "button-only", drop: false }) },
    ],
    scripts: ["file-upload.js", "file-upload-motion.js"],
    scriptNote: "file-upload.js がないと、ブラウザ標準のファイル選択欄になります。file-upload-motion.js は一覧の高さをなめらかに変えるスクリプトで、なくても使えます。送信は、フォームなど使う側で行います。",
    attrs: [
      ["max-files", [], "選べる数の上限"],
      ["max-file-size", [], "1ファイルの大きさの上限。5MBのように、B、KB、MB、GBで書く"],
      ["max-total-size", [], "全部を合わせた大きさの上限"],
      ["data-drop-area-size", ["viewport", "normal"], "ドロップできる範囲。書かないとウィンドウ全体。normalは枠の中だけ"],
      ["data-error-invalid-type", [], "種類が違うときのエラーの文"],
      ["multiple", [], "inputに付ける。複数選べるようになる"],
      ["accept", [], "inputに付ける。選べる種類"],
      ["data-error", ["true"], "一覧の項目に付ける。エラーの色になる"],
    ],
  },
  {
    id: "horizontal-menu",
    name: "水平メニュー",
    cls: "dads-horizontal-menu",
    cat: "操作",
    words: "ナビゲーション グローバルメニュー ヘッダー",
    lead: "メニューの項目を横に並べます。サイトのヘッダーなどで使います。",
    tile: () => horizontalMenu({ current: "ホーム" }),
    controls: [seg("current", "今いる項目", ["ホーム", "注文", "お知らせ"], "ホーム"), toggle("icons", "アイコン", true)],
    render: (s) => horizontalMenu(s),
    motion: [
      { name: "ホバー", dur: ["slow", 1], ease: "spring", note: "下の棒が中央から左右へ伸び、アイコンが1.12倍になって6度傾く", play: "hover", on: "li:last-child > a" },
      { name: "今いる項目が変わったとき", dur: ["slow", 1], ease: "spring", note: "前の項目の棒が縮み、次の項目の棒が伸びる", play: "current" },
    ],
    examples: [
      { title: "文字だけ", html: horizontalMenu({ current: "注文" }) },
      { title: "リンクとボタンを混ぜる", html: horizontalMenu({ items: [["ホーム"], ["商品", "mixed-menu"]], current: "ホーム", panels: { "mixed-menu": `<dads-mega-menu id="mixed-menu" class="dads-mega-menu" popover="auto">\n  ${indent(megaColumn(...megaMenus.商品.columns[0]), 2)}\n</dads-mega-menu>` } }), note: "ボタンで開く面は、メガメニューで作ります。" },
    ],
    attrs: [
      ["aria-current", ["page", "true"], "今いる項目に付ける。文字が太くなり、下に棒が出る"],
      ["aria-expanded", ["true", "false"], "面を開くボタンに付ける。メガメニューでは mega-menu.js が切り替える"],
      ["dads-horizontal-menu__front-icon", [], "文字の前のアイコンに付けるクラス"],
      ["dads-horizontal-menu__chevron", [], "ボタンの下向き矢印に付けるクラス。開くと180度回る"],
    ],
  },
  {
    id: "mega-menu",
    name: "メガメニュー",
    cls: "dads-mega-menu",
    cat: "操作",
    words: "ナビゲーション グローバルメニュー ヘッダー ドロップダウン popover",
    lead: "水平メニューのボタンから開く、大きなメニューです。リンクを列に分けて並べます。",
    tile: () => megaMenu({ id: "t-mega" }),
    controls: [
      seg("content", "中身", [["title", "見出しと2列"], ["columns", "2列"], ["banner", "1列と画像"], ["column", "1列"]], "title"),
    ],
    render: (s, id = "") =>
      megaMenu({ id: `${id}mega`, title: s.content === "title", columns: ["title", "columns"].includes(s.content) ? 2 : 1, banner: s.content === "banner" }),
    motion: [
      { name: "開いたとき", dur: ["slow", 0.8], ease: "spring", note: "面が14px下り、中の列が左から70msずつ遅れて出る", play: "expand", on: "button", state: { content: "column" } },
      { name: "閉じたとき", dur: ["base", 1], ease: "in-out", note: "14px上へ戻りながら消える", play: "collapse", on: "button", state: { content: "column" } },
    ],
    examples: [{ title: "画像付きの項目", html: megaMenu({ id: "with-banner", columns: 1, title: false, banner: true }) }],
    scripts: ["mega-menu.js", "mega-menu-motion.js"],
    scriptNote: "mega-menu.js は、面を開いたボタンの下に置きます。mega-menu-motion.js は、Safariでも閉じる動きを見せるためのスクリプトで、なくても使えます。horizontal-menu.css、menu-list.css、link.css も使います。",
    attrs: [
      ["data-js-mega-menu-navigation", [], "必須。水平メニューの ul に付ける。面の幅と位置はこの要素に合わせる"],
      ["popovertarget", [], "ボタンに付ける。開くメガメニューのidを書く"],
      ["popover", ["auto"], "dads-mega-menu に付ける。外側を押すかEscキーで閉じる"],
      ["popovertargetaction", ["hide"], "面の中に閉じるボタンを置くときに付ける"],
      ["dads-mega-menu__title", [], "左の見出しの欄。要らなければ書かない"],
      ["dads-mega-menu__menu", [], "リンクの列。中にメニューリストを置く"],
      ["dads-mega-menu__banner-menu", [], "画像付きの項目の列"],
    ],
  },
  {
    id: "toc",
    name: "目次",
    cls: "dads-toc",
    cat: "操作",
    words: "もくじ ページ内リンク 見出し table of contents",
    lead: "ページの中の見出しへのリンクを並べます。長いページで使います。",
    tile: () => toc({ id: "t-toc", items: [["注文について", "#"], ["配送について", "#"], ["返品について", "#"]] }),
    controls: [seg("border", "枠線", [["", "なし"], ["dotted", "点線"], ["solid", "実線"]], ""), toggle("nested", "階層を付ける")],
    render: (s, id = "") => toc({ ...s, id: `${id}toc` }),
    motion: [
      { name: "読んでいる見出しが変わったとき", dur: ["slow", 1], ease: "spring", note: "左の印が次の項目へ滑る", play: "mark" },
      { name: "リンクのホバー", dur: ["base", 1.6], ease: "out", note: "下線が左から伸びる", play: "hover", on: "li:nth-child(2) > a" },
    ],
    examples: [{ title: "枠線を付ける", html: toc({ id: "bordered", border: "solid", nested: true }), note: "このページの見出しにつながっています。スクロールすると印が動きます。" }],
    scripts: ["toc-motion.js"],
    scriptNote: "読んでいる見出しに印を付け、リンクを押すと見出しまでなめらかに動かすスクリプトです。なくても使えます。list.css と link.css も使います。",
    attrs: [
      ["data-border", ["dotted", "solid"], "枠線。書かなければ枠なし"],
      ["aria-labelledby", [], "目次の見出しのidを書く"],
      ["aria-current", ["true"], "読んでいる見出しのリンクに付く。toc-motion.js が切り替える"],
    ],
  },
  {
    id: "list",
    name: "箇条書きリスト",
    cls: "dads-list",
    cat: "表示",
    words: "番号付きリスト ul ol li 手順",
    lead: "項目を縦に並べます。番号を付けたり、項目の下に別のリストを入れたりできます。",
    tile: () => list({ items: returns, mark: "number" }),
    controls: [
      seg("mark", "番号", [["", "なし"], ["number", "1."], ["circle", "①"]], ""),
      seg("spacing", "項目の間隔", [["", "なし"], "4", "8", "12"], "8"),
      toggle("link", "リンク"),
    ],
    render: (s) => list({ ...s, items: returns }),
    motion: [],
    examples: [
      { title: "階層を付ける", html: list({ items: [["送るもの", { items: ["商品", "納品書"] }], ["手順", { items: returns, mark: "number" }]] }), note: "中のリストにも同じ data-spacing を付けます。" },
      { title: "番号とリンク", html: list({ items: returns, mark: "number", link: true }), note: "番号の span は、リンクの中の最初に置きます。" },
    ],
    attrs: [
      ["data-spacing", ["4", "8", "12"], "項目の上下の間隔。単位はpx"],
      ["data-marker", ["number"], "番号を付ける。番号は各項目の最初の span に書くので、①や(1)にもできる"],
    ],
  },
  {
    id: "carousel",
    name: "カルーセル",
    cls: "dads-carousel",
    cat: "表示",
    words: "スライドショー スライダー 画像 バナー",
    lead: "複数の画像を1枚ずつ切り替えて見せます。スマートフォンでは、指で左右に払っても送れます。",
    tile: () => carousel({ id: "t-carousel", link: false }),
    controls: [seg("count", "枚数", ["2", "3", "4"], "4"), toggle("heading", "見出し"), toggle("link", "リンク", true)],
    render: (s, id = "") => carousel({ ...s, count: Number(s.count), id: `${id}carousel` }),
    motion: [
      { name: "次へ送ったとき", dur: ["slow", 0.8], ease: "out", note: "前の画像が左へ抜け、次の画像が右から入る", play: "click", on: "[data-js-next-slide-button]" },
      { name: "リンクのホバー", dur: ["slow", 1.4], ease: "out", note: "画像が1.03倍になる", play: "hover", on: "[data-js-main-link]" },
    ],
    examples: [
      {
        title: "画像が1枚のとき",
        html: `<div class="dads-carousel-single">
  <a class="dads-carousel-single__link" href="#">
    <img class="dads-carousel-single__image" src="images/slide-2.svg" width="960" height="540" alt="海とヨットの絵">
  </a>
</div>`,
        note: "carousel-single.css だけで使えます。スクリプトは要りません。",
      },
    ],
    scripts: ["carousel.js", "carousel-motion.js"],
    scriptNote: "carousel.js が画像を切り替えます。carousel-motion.js は、画像を滑らせる動きと、指で払う操作を付けるスクリプトで、なくても使えます。disclosure.css も使います。",
    attrs: [
      ["breakpoint-rem", ["64"], "必須。カルーセルの幅がこの値以上なら、番号のボタンと次の画像を出す。CSSに合わせて64と書く"],
      ["data-js-unit", [], "番号の前に付けて読み上げる言葉。例: スライド"],
      ["data-js-slide", [], "「すべてのスライド」の中の、1枚ごとの li に付ける。全部の画像をここに書く"],
      ["aria-label", [], "カルーセルの名前。見出しがあるときは、代わりに aria-labelledby で見出しのidを書く"],
    ],
  },
  {
    id: "blockquote",
    name: "引用ブロック",
    cls: "dads-blockquote",
    cat: "表示",
    words: "引用文 blockquote",
    lead: "ほかの文書から引用した文章を、地の文と分けて見せます。",
    tile: () => blockquote(),
    controls: [seg("body", "中身", [["one", "段落1つ"], ["many", "段落2つ"], ["list", "リスト"]], "one")],
    render: (s) => blockquote(s),
    motion: [{ name: "表示されたとき", dur: ["slow", 1], ease: "spring", note: "左上と右下のかぎ括弧が、内側から外へ14px動いて出る", play: "replay" }],
    examples: [
      { title: "リストを入れる", html: blockquote({ body: "list" }), note: "最初と最後の要素の外側の余白は、自動で消えます。" },
    ],
    attrs: [["dads-blockquote", [], "blockquote タグに付ける。中には p やリストを入れる"]],
  },
  {
    id: "description-list",
    name: "説明リスト",
    cls: "dads-description-list",
    cat: "表示",
    words: "定義リスト dl dt dd 用語",
    lead: "項目名と説明を組にして並べます。",
    tile: () => descriptionList({}),
    controls: [seg("marker", "マーカー", [["", "なし"], ["bullet", "点"], ["number", "番号"], ["icon", "アイコン"]], "")],
    render: (s) => descriptionList(s),
    motion: [],
    examples: [
      { title: "番号を付ける", html: descriptionList({ marker: "number", items: [["商品を箱に入れる", "届いたときの箱を使えます。"], ["伝票を貼る", "箱に入っている返品用の伝票を使います。"]] }), note: "番号は、dt の最初の span に書きます。" },
    ],
    attrs: [
      ["data-marker", ["bullet", "custom"], "bulletは点を付ける。customは dt の最初の span に、番号やアイコンを書く"],
      ["dads-description-list__item", [], "dt と dd の組を囲む div に付けるクラス"],
    ],
  },
  {
    id: "divider",
    name: "ディバイダー",
    cls: "dads-divider",
    cat: "表示",
    words: "区切り線 罫線 hr",
    lead: "内容の区切りに横線を引きます。",
    tile: () => [divider(), divider({ line: "dashed", width: "2" }), divider({ color: "black", width: "4" })].join("\n"),
    controls: [
      seg("color", "色", [["solid-gray-420", "gray-420"], ["solid-gray-536", "gray-536"], "black"], "solid-gray-420"),
      seg("line", "線の種類", ["solid", "dashed"], "solid"),
      seg("width", "太さ", ["1", "2", "3", "4"], "1"),
    ],
    render: (s) => divider(s),
    motion: [{ name: "表示されたとき", dur: ["slow", 1.4], ease: "out", note: "線が左から右へ伸びる", play: "replay", state: { width: "4" } }],
    examples: [
      { title: "話題を区切る", html: `<p>ご注文ありがとうございます。</p>\n${divider()}\n<p>領収書は、注文履歴から発行できます。</p>` },
      { title: "飾りとして引く", html: `${divider({ tag: "div", color: "black", width: "2" })}\n<p>配送について</p>`, note: "話題の区切りではない線には、hr ではなく div を使います。" },
    ],
    attrs: [
      ["data-color", ["solid-gray-420", "solid-gray-536", "black"], "線の色"],
      ["data-style", ["solid", "dashed"], "実線か破線か"],
      ["data-width", ["1", "2", "3", "4"], "線の太さ。単位はpx"],
    ],
  },
  {
    id: "image",
    name: "画像",
    cls: "dads-image",
    cat: "表示",
    words: "写真 図 キャプション figure img",
    lead: "画像を角丸で表示します。キャプションやリンクを付けられます。",
    tile: () => image({ link: true, caption: "" }),
    controls: [
      seg("caption", "キャプション", [["", "なし"], ["plain", "枠なし"], "dashed", "solid"], "dashed"),
      toggle("bordered", "枠線", true),
      toggle("link", "リンク"),
      toggle("full", "幅いっぱい"),
    ],
    render: (s) => image(s),
    motion: [
      { name: "リンクのホバー", dur: ["slow", 1.4], ease: "out", note: "画像が枠の中で1.05倍になり、枠線が1pxから3pxになる", play: "hover", on: "a", state: { link: true, caption: "" } },
      { name: "リンクを押したとき", dur: ["slow", 1], ease: "spring", note: "0.98倍に縮む", play: "press", on: "a", state: { link: true, caption: "" } },
    ],
    examples: [
      { title: "リンクにする", html: image({ n: 2, alt: "海とヨットの絵", link: true, caption: "plain" }), note: "枠の div を a に替えます。枠線はリンクの色になります。" },
    ],
    attrs: [
      ["data-full-width", [], "置いた場所の幅いっぱいに広げる。figure に付ける"],
      ["data-bordered", [], "枠線を付ける。dads-image__image-area に付ける"],
      ["data-style", ["dashed", "solid"], "キャプションの枠。書かなければ枠なし"],
    ],
  },
  {
    id: "emergency-banner",
    name: "緊急時バナー",
    cls: "dads-emergency-banner",
    cat: "表示",
    words: "災害 警告 重要 お知らせ",
    lead: "災害や大きな障害など、すぐに読んでほしい情報をページの上に出します。",
    tile: () => emergencyBanner({ action: false }),
    controls: [toggle("time", "更新日時", true), toggle("action", "ボタン", true)],
    render: (s) => emergencyBanner(s),
    motion: [
      { name: "表示されたとき", dur: ["slow", 1.8], ease: "out", note: "下から出たあと、赤い輪が外へ16px広がって消える。2回繰り返す", play: "replay", state: { action: false } },
      { name: "ボタンのホバー", dur: ["slow", 1], ease: "spring", note: "2px上がり、アイコンが右上へ2px寄る", play: "hover", on: ".dads-emergency-banner__button" },
    ],
    examples: [],
    attrs: [
      ["dads-emergency-banner__timestamp", [], "更新日時の time タグに付けるクラス。datetime も書く"],
      ["dads-emergency-banner__body", [], "本文を囲むクラス"],
      ["dads-emergency-banner__button", [], "詳しいページへのリンクに付けるクラス"],
    ],
  },
  {
    id: "utility-link",
    name: "ユーティリティーリンク",
    cls: "dads-utility-link",
    cat: "操作",
    words: "補助 ヘッダー フッター a",
    lead: "ヘルプやお問い合わせなど、ヘッダーやフッターに置く補助的なリンクです。",
    tile: () => [utilityLink({ icon: true }), utilityLink({ label: "採用情報", tab: true })].join("\n"),
    controls: [text("label", "文字", "ヘルプ"), toggle("icon", "前のアイコン", true), toggle("tab", "新しいタブで開く")],
    render: (s) => utilityLink(s),
    motion: [
      { name: "ホバーの下線", dur: ["base", 1.6], ease: "out", note: "下線が左から1pxから2pxに変わる", play: "hover" },
      { name: "ホバーのアイコン", dur: ["slow", 1], ease: "spring", note: "後ろのアイコンが右上へ2px寄る", play: "hover", state: { tab: true } },
    ],
    examples: [
      { title: "横に並べる", html: `<div style="display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem">\n  ${indent([utilityLink({}), utilityLink({ label: "お問い合わせ" }), utilityLink({ label: "採用情報", tab: true })].join("\n"), 2)}\n</div>` },
    ],
    attrs: [
      ["dads-utility-link__label", [], "リンクの文字に付けるクラス。下線はここに付く"],
      ["dads-utility-link__lead-icon", [], "文字の前のアイコンに付けるクラス"],
      ["dads-utility-link__tail-icon", [], "文字の後ろのアイコンに付けるクラス"],
    ],
  },
  {
    id: "menu-list-box",
    name: "メニューリストボックス",
    cls: "dads-menu-list-box",
    cat: "操作",
    words: "ドロップダウン ポップアップ メニュー",
    lead: "ボタンを押すと、操作の一覧が開きます。矢印キーでも選べます。",
    tile: () => menuListBox({ id: "t-menu" }),
    controls: [
      seg("look", "スタイル", ["text", "outlined", "filled"], "outlined"),
      seg("size", "サイズ", ["md", "sm"], "md"),
      seg("weight", "文字の太さ", ["normal", "bold"], "normal"),
      toggle("icons", "項目のアイコン", true),
    ],
    render: (s, id = "") => menuListBox({ ...s, id: `${id}box` }),
    motion: [
      { name: "開いたとき", dur: ["slow", 0.8], ease: "spring", note: "一覧が10px上から0.9倍で出て、項目が40msずつ遅れて並ぶ。矢印は180度回る", play: "expand", on: "[data-js-opener]" },
      { name: "閉じたとき", dur: ["base", 1], ease: "in-out", note: "8px上がりながら薄くなる", play: "collapse", on: "[data-js-opener]" },
    ],
    examples: [
      {
        title: "選んだ項目を受け取る",
        html: `<div id="row-menu">\n  ${indent(menuListBox({ id: "row" }), 2)}\n</div>\n<p id="row-result" role="status">まだ選ばれていません</p>`,
        script: `const result = document.querySelector("#row-result");
document.querySelector("#row-menu").addEventListener("menuitemselect", (event) => {
  result.textContent = \`「\${event.detail.selectedValue}」を選びました\`;
});`,
        note: "項目を選ぶと menuitemselect イベントが起きます。",
      },
    ],
    scripts: ["menu-list-box.js", "menu-list-box-motion.js"],
    scriptNote: "menu-list-box.js が開閉と矢印キーの操作を受け持ちます。menu-list-box-motion.js は、薄くなりながら閉じる動きを付け、画面の右にはみ出す一覧を左へずらします。menu-list.css も使います。",
    attrs: [
      ["data-style", ["text", "outlined", "filled"], "ボタンの見た目"],
      ["data-size", ["sm", "md"], "ボタンのサイズ"],
      ["data-text-weight", ["normal", "bold"], "ボタンの文字の太さ"],
      ["aria-controls", [], "一覧の ul の id を書く"],
      ["data-js-menu-item", [], "選べる項目に付ける。role=\"menuitem\" も書く"],
    ],
  },
  {
    id: "language-selector",
    name: "ランゲージセレクター",
    cls: "dads-language-selector",
    cat: "操作",
    words: "言語切り替え 多言語 翻訳",
    lead: "ページの言語を切り替えるリンクを、ボタンから開く一覧にまとめます。",
    tile: () => languageSelector({ id: "t-language" }),
    controls: [
      seg("look", "スタイル", ["text", "outlined", "filled"], "text"),
      seg("size", "サイズ", ["md", "sm"], "sm"),
      pick("now", "今の言語", languages, "ja"),
    ],
    render: (s, id = "") => languageSelector({ ...s, id: `${id}language` }),
    motion: [
      { name: "開いたとき", dur: ["slow", 0.8], ease: "spring", note: "一覧が10px上から0.9倍で出て、最後に今の言語のチェックが弾んで出る", play: "expand", on: "[data-js-opener]" },
      { name: "閉じたとき", dur: ["base", 1], ease: "in-out", note: "8px上がりながら薄くなる", play: "collapse", on: "[data-js-opener]" },
    ],
    examples: [],
    scripts: ["language-selector.js", "menu-list-box-motion.js"],
    scriptNote: "language-selector.js が開閉と矢印キーの操作を受け持ちます。menu-list-box-motion.js は、薄くなりながら閉じる動きを付け、画面の右にはみ出す一覧を左へずらします。menu-list.css と menu-list-box.css も使います。",
    attrs: [
      ["href", [], "その言語のページのURL"],
      ["lang", [], "項目の文字の言語。hreflang には、リンク先のページの言語を書く"],
      ["data-current", [], "今の言語に付ける。aria-current=\"true\" も書く。チェックはこの項目にだけ出る"],
      ["data-style", ["text", "outlined", "filled"], "ボタンの見た目"],
      ["data-size", ["sm", "md"], "ボタンのサイズ"],
    ],
  },
];

export const defaults = (component) => Object.fromEntries(component.controls.map((c) => [c.name, c.value]));
