/* 一覧サイトの動作 */
import { components, defaults, highlight } from "./components.js";
import { closeDialog } from "./src/components/dialog-motion.js";
import { closeNotificationBanner } from "./src/components/notification-banner.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const isOn = (button) => button.getAttribute("aria-checked") === "true";
const setOn = (button, on) => button.setAttribute("aria-checked", String(on));

/* iPhoneのSafariで、押している間の動きを出す */
document.addEventListener("touchstart", () => {}, { passive: true });

/* ---- 大きさが変わるところを、なめらかにつなぐ ---- */

const timing = (ease) => {
  const style = getComputedStyle(root);
  return { duration: parseFloat(style.getPropertyValue("--lav-duration-slow")), easing: style.getPropertyValue(`--lav-ease-${ease}`).trim() };
};

/* 高さが変わる操作を、前の高さから動かして見せる */
const resize = (el, change) => {
  const before = el.offsetHeight;
  change();
  for (const animation of el.getAnimations()) if (animation.id === "resize") animation.cancel();
  const after = el.offsetHeight;
  if (before === after || still.matches) return;
  el.animate({ height: [`${before}px`, `${after}px`], overflow: ["clip", "clip"] }, { ...timing("out"), id: "resize" });
};

/* 文字を替えて幅が変わるボタン */
const setText = (button, label, text) => {
  const before = getComputedStyle(button).width;
  label.textContent = text;
  const after = getComputedStyle(button).width;
  if (before === after || still.matches) return;
  button.animate({ width: [before, after], whiteSpace: ["nowrap", "nowrap"], overflow: ["clip", "clip"] }, timing("out"));
};

/* お知らせを閉じて、ms後に戻す。その間、場所は空けておく。「閉じる」を押したときは部品側がもう閉じ始めている */
const closeAndBack = async (banner, ms) => {
  const box = banner.parentElement;
  box.style.minHeight = `${box.offsetHeight}px`;
  closeNotificationBanner(banner);
  await wait(ms);
  banner.hidden = false;
  box.style.minHeight = "";
};

const flip = (details) => {
  details.open = !details.open;
};

/* ---- ライトとダーク ---- */

const dark = $("#dark");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const syncDark = () => setOn(dark, root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);
syncDark();
systemDark.addEventListener("change", syncDark);
dark.addEventListener("change", () => {
  root.dataset.theme = isOn(dark) ? "dark" : "light";
  try {
    localStorage.setItem("lav-theme", root.dataset.theme);
  } catch {}
});

/* ---- どのページにもある操作 ---- */

document.addEventListener("click", (e) => {
  /* 見本のリンクでは移動しない。carousel.js は、href をページのURL付きに書き換える */
  if (e.target.closest('a[href$="#"]')) e.preventDefault();

  /* 見本を閉じたら、少しして戻す */
  const close = e.target.closest(".dads-notification-banner__close");
  if (close) closeAndBack(close.closest(".dads-notification-banner"), 1600);

  /* command に対応していないブラウザのための代わり */
  const button = "commandForElement" in HTMLButtonElement.prototype ? null : e.target.closest("[commandfor]");
  const dialog = button && document.getElementById(button.getAttribute("commandfor"));
  if (dialog) button.getAttribute("command") === "close" ? closeDialog(dialog) : dialog.showModal();

  /* 見本のページナビゲーションで、数字を進める。使用例は自分のスクリプトで動く */
  const control = e.target.closest(".dads-page-navigation:not([id]) [data-control]");
  if (control) turnPage(control);

  const copy = e.target.closest("[data-copy]");
  if (copy) copyCode(copy);
});

const turnPage = (control) => {
  const counter = $(".dads-page-navigation__counter", control.closest("nav"));
  const [now, total] = counter.textContent.split("/").map(Number);
  counter.textContent = `${Math.min(total, Math.max(1, now + (control.dataset.control === "next" ? 1 : -1)))} / ${total}`;
};

/* 今いる項目を、次のリンクへ移す */
const nextCurrent = (menu) => {
  const links = $$("a", menu);
  const now = links.findIndex((a) => a.ariaCurrent);
  links[now].removeAttribute("aria-current");
  links[(now + 1) % links.length].setAttribute("aria-current", "page");
};

/* 目次の印を動かす。ふだんは toc-motion.js がスクロールに合わせて動かす */
const markToc = (toc, index) => {
  const list = $(".dads-list", toc);
  const links = $$("a", toc);
  links.forEach((a, i) => (i === index % links.length ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  const { top, height } = links[index % links.length].getBoundingClientRect();
  list.style.setProperty("--_toc-top", `${top - list.getBoundingClientRect().top}px`);
  list.style.setProperty("--_toc-height", `${height}px`);
};

const copyCode = async (button) => {
  const label = $("span", button);
  let result = "コピーしました";
  try {
    await navigator.clipboard.writeText($("code", button.parentElement).textContent);
  } catch {
    result = "コピーできませんでした";
  }
  setText(button, label, result);
  clearTimeout(button.timer);
  button.timer = setTimeout(() => setText(button, label, "コピー"), 1600);
};

/* ---- 目次 ---- */

const side = $("#side");
const menu = $(".menu");
menu.addEventListener("click", () => {
  const on = menu.ariaExpanded !== "true";
  menu.ariaExpanded = String(on);
  side.classList.toggle("is-shown", on);
});
/* 左の目次で、今のページが見える位置までスクロールしておく */
const current = $("[aria-current]", side);
if (current.offsetTop > side.clientHeight - 80) side.scrollTop = current.offsetTop - side.clientHeight / 2;

/* 右の目次で、読んでいる区画に印を付ける */
const tocLinks = $$(".toc a");
if (tocLinks.length) {
  const secs = tocLinks.map((a) => $(a.hash));
  const mark = () => {
    const end = scrollY + innerHeight >= root.scrollHeight - 4;
    const at = end ? secs.length - 1 : secs.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.35);
    tocLinks.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

/* ---- 一覧 ---- */

const startIndex = () => {
  const grid = $(".list");
  const groups = $$(".group", grid);
  const tiles = $$(".tile", grid);
  const search = $("#q");
  const auto = $("#auto");

  /* 絞り込み。残った行が、元の場所から滑って移る */
  const filter = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const before = new Map(tiles.filter((t) => !t.hidden).map((t) => [t, [t.offsetLeft, t.offsetTop]]));
    const height = grid.offsetHeight;
    for (const t of tiles) t.hidden = !words.every((w) => t.dataset.words.includes(w));
    for (const g of groups) g.hidden = !$(".tile:not([hidden])", g);
    const shown = tiles.filter((t) => !t.hidden);
    $(".none").textContent = shown.length ? "" : "該当するコンポーネントはありません。";
    if (still.matches) return;
    /* 下の区画も一緒に滑らせる。余白で動かす */
    grid.animate({ marginBottom: [`${height - grid.offsetHeight}px`, "0px"] }, timing("out"));
    for (const t of shown) {
      const from = before.get(t);
      if (!from) t.animate([{ opacity: 0 }, { opacity: 1 }], timing("out"));
      else if (from[0] !== t.offsetLeft || from[1] !== t.offsetTop)
        t.animate([{ translate: `${from[0] - t.offsetLeft}px ${from[1] - t.offsetTop}px` }, { translate: "0 0" }], timing("spring"));
    }
  };
  search.addEventListener("input", filter);
  if (search.value) filter();

  /* 自動再生 */
  let timer = 0;
  let turn = 0;
  let run = 0;

  const type = async (input, text) => {
    const mine = run;
    for (let n = 0; n <= text.length && mine === run; n++) {
      input.value = text.slice(0, n);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await wait(45);
    }
  };
  const demoText = { "t-name": "山田 花子", "t-zip": "1000001", "t-memo": "届いた商品のサイズが違いました。" };
  const typeInto = (t) => {
    const input = $("input, textarea", t);
    const text = demoText[input.id];
    /* 自分で入力した文字は消さない */
    if (input.value && !text.startsWith(input.value)) return;
    return type(input, input.value === text ? "" : text);
  };
  const restart = (el) => {
    const copy = el.cloneNode(true);
    el.replaceWith(copy);
  };
  const acts = {
    async button(t) {
      const button = $(".dads-button", t);
      await wait(450);
      button.classList.add("is-active");
      await wait(180);
      button.classList.remove("is-active");
      setText(button, button, "保存しました");
      await wait(1300);
      setText(button, button, "保存する");
    },
    async switch(t) {
      $("[data-js-toggle]", t).click();
      await wait(500);
      $('[data-js-option][aria-checked="false"]', t).click();
    },
    checkbox: (t) => $$("input", t)[1].click(),
    radio: (t) => $("input:not(:checked)", t).click(),
    "input-text": typeInto,
    "form-control-label": typeInto,
    textarea: typeInto,
    select: (t) => {
      const select = $("select", t);
      select.selectedIndex = (select.selectedIndex + 1) % select.options.length;
    },
    "notification-banner": (t) => closeAndBack($(".dads-notification-banner", t), 1000),
    accordion: (t) => flip($("details", t)),
    disclosure: (t) => flip($("details", t)),
    "chip-label": (t) => restart($(".chips", t)),
    "notice-block": (t) => restart($(".dads-notice-block", t)),
    tab: (t) => {
      const tabs = $$(".dads-tab__tab", t);
      const next = tabs[(tabs.findIndex((el) => el.ariaSelected === "true") + 1) % tabs.length];
      /* タブのスクリプトはフォーカスも移すので、押す間だけ受け付けない状態にする */
      const demo = $(".demo", t);
      demo.inert = true;
      next.click();
      demo.inert = false;
    },
    /* 9ページ目の次は、最初へ戻す */
    "page-navigation": (t) => {
      const counter = $(".dads-page-navigation__counter", t);
      if (parseInt(counter.textContent, 10) > 8) counter.textContent = "1 / 10";
      else turnPage($('[data-control="next"]', t));
    },
    "progress-indicator": (t) => {
      const bar = $("dads-progress-indicator", t);
      bar.value = bar.value >= 100 ? 0 : Math.min(100, bar.value + 35);
    },
    /* 次の月と前の月を交互に出す */
    calendar: (t) => $(turn % 2 ? "[data-js-next-month-button]" : "[data-js-prev-month-button]", t).click(),
    async "file-upload"(t) {
      const area = $("[data-js-drop-area]", t);
      area.dataset.dragover = "true";
      await wait(1300);
      delete area.dataset.dragover;
    },
    "horizontal-menu": (t) => nextCurrent(t),
    toc: (t) => markToc($(".dads-toc", t), $$("a", t).findIndex((a) => a.ariaCurrent) + 1),
    carousel: (t) => $("[data-js-next-slide-button]", t).click(),
    heading: (t) => restart($(".dads-heading", t)),
    "step-navigation": (t) => restart($(".dads-step-navigation", t)),
    blockquote: (t) => restart($(".dads-blockquote", t)),
    divider: (t) => $$(".dads-divider", t).forEach(restart),
    "emergency-banner": (t) => restart($(".dads-emergency-banner", t)),
  };
  /* 自動再生中だけ .is-hover などを付ける要素 */
  const marks = { button: [".dads-button", "is-hover"], breadcrumb: [".dads-breadcrumb__link", "is-hover"], card: [".dads-card-example-1", "is-hover"], link: [".dads-link", "is-hover"], select: ["select", "is-open"], "input-text": ["input", "is-focus"], "form-control-label": ["input", "is-focus"], textarea: ["textarea", "is-focus"], "combobox-select": [".dads-combobox-select__trigger", "is-focus"], "resource-list": [".dads-resource-list__body", "is-hover"], table: ["tbody tr", "is-hover"], "modal-dialog": [".dads-button", "is-hover"], "menu-list": ["li:last-child > a", "is-hover"], drawer: [".dads-hamburger-menu-button", "is-hover"], "hamburger-menu-button": [".dads-hamburger-menu-button:last-child", "is-hover"], "search-box": ["input", "is-focus"], "page-navigation": ['[data-control="next"]', "is-hover"], "date-picker": [".dads-date-picker__calendar-button", "is-hover"], "mega-menu": ["button", "is-hover"], image: ["a", "is-hover"], "utility-link": [".dads-utility-link:last-child", "is-hover"], "menu-list-box": ["[data-js-opener]", "is-hover"], "language-selector": ["[data-js-opener]", "is-hover"] };

  const cool = () => {
    run++;
    for (const t of $$(".hot", grid)) {
      t.classList.remove("hot");
      const [selector, name] = marks[t.dataset.tile] ?? [];
      if (selector) $(selector, t).classList.remove(name);
    }
  };
  /* まだ動いていないものを、隣が続かない順で選ぶ */
  const order = ["switch", "card", "button", "checkbox", "notification-banner", "chip-label", "textarea", "radio", "accordion", "heading", "input-text", "breadcrumb", "link", "form-control-label", "disclosure", "resource-list", "notice-block", "tab", "select", "table", "combobox-select", "modal-dialog", "step-navigation", "drawer", "menu-list", "hamburger-menu-button", "progress-indicator", "search-box", "page-navigation", "calendar", "date-picker", "file-upload", "carousel", "toc", "horizontal-menu", "mega-menu", "blockquote", "utility-link", "divider", "image", "menu-list-box", "emergency-banner", "language-selector"];
  const played = (t) => Number(t.dataset.played ?? order.indexOf(t.dataset.tile) - order.length);
  const step = () => {
    if (document.hidden) return;
    const seen = tiles.filter((t) => {
      const { top, height } = t.getBoundingClientRect();
      const center = top + height / 2;
      return order.includes(t.dataset.tile) && !t.hidden && center > 0 && center < innerHeight;
    });
    cool();
    if (!seen.length) return;
    const t = seen.sort((a, b) => played(a) - played(b))[0];
    t.dataset.played = ++turn;
    t.classList.add("hot");
    const [selector, name] = marks[t.dataset.tile] ?? [];
    if (selector) $(selector, t).classList.add(name);
    acts[t.dataset.tile]?.(t);
  };
  /* 自動で文字が変わる間は、読み上げソフトに知らせない */
  const hush = (on) => {
    for (const el of $$("[data-announcer], .dads-carousel__main[aria-live]", grid)) el.setAttribute("aria-live", on ? "off" : (el.dataset.announcer ?? "polite"));
  };
  const play = (on) => {
    clearInterval(timer);
    cool();
    setOn(auto, on);
    hush(on);
    if (on) timer = setInterval(step, 1700);
  };
  auto.addEventListener("change", () => play(isOn(auto)));
  const stop = (e) => {
    if (e.isTrusted && isOn(auto)) play(false);
  };
  /* スクロールのために触れただけでは止めない */
  grid.addEventListener("click", stop);
  grid.addEventListener("keydown", stop);
  grid.addEventListener("focusin", stop);
  still.addEventListener("change", () => play(!still.matches));
  if (!still.matches) setTimeout(() => play(true), 1200);
};

/* ---- 部品のページ ---- */

const parse = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
};

/*
 * 前のHTMLと次のHTMLの違いだけを、表示中の見本に写す
 * 要素を残すので、設定を変えたときも部品の動きが見える
 */
const patch = (live, before, after) => {
  const same = before.childNodes.length === after.childNodes.length && [...before.childNodes].every((node, i) => node.nodeName === after.childNodes[i].nodeName);
  if (!same) {
    live.replaceChildren(...[...after.childNodes].map((node) => document.importNode(node, true)));
    return;
  }
  /* scroll-shadow.js が足す影は、元のHTMLにないので飛ばす */
  const targets = [...live.childNodes].filter((node) => !node.matches?.('[class^="dads-scroll-shadow__"]'));
  before.childNodes.forEach((old, i) => {
    const next = after.childNodes[i];
    const target = targets[i];
    if (old.nodeType !== 1) {
      if (old.data !== next.data) target.data = next.data;
      return;
    }
    if (old.isEqualNode(next)) return;
    /* 読み込んだあとに中身を組み替える部品なので、丸ごと入れ替える */
    if (old.localName === "dads-progress-indicator" && old.innerHTML !== next.innerHTML) {
      target.replaceWith(document.importNode(next, true));
      return;
    }
    if (["dads-combobox-select", "dads-tab", "dads-tab-aria", "dads-calendar", "dads-date-picker", "dads-file-upload", "dads-carousel"].includes(old.localName)) {
      target.replaceWith(document.importNode(next, true));
      return;
    }
    for (const { name } of old.attributes) if (!next.hasAttribute(name)) target.removeAttribute(name);
    for (const { name, value } of next.attributes) if (old.getAttribute(name) !== value) target.setAttribute(name, value);
    if (old.hasAttribute("checked") !== next.hasAttribute("checked")) target.checked = next.hasAttribute("checked");
    patch(target, old, next);
  });
};

const startComponent = (component) => {
  /* 見本と設定 */
  const panel = $(".panel");
  const sample = $(".plate .sample");
  const code = $(".stage .code code");
  let html = component.render(defaults(component));
  /* 見本の前後の改行を外して、patch の数え方を揃える */
  sample.replaceChildren(document.importNode(parse(html), true));

  const update = () => {
    const state = defaults(component);
    for (const el of $$("[data-control]", panel)) {
      if (el.type === "radio" && !el.checked) continue;
      state[el.dataset.control] = el.matches("button") ? isOn(el) : el.value;
    }
    const next = component.render(state);
    if (next === html) return;
    resize($(".stage"), () => {
      patch(sample, parse(html), parse(next));
      code.innerHTML = highlight(next);
    });
    html = next;
  };
  panel.addEventListener("input", update);
  panel.addEventListener("submit", (e) => e.preventDefault());

  /* アニメーション */
  const slow = $("#slow");
  slow?.addEventListener("change", () => {
    for (const el of $$(".motion .sample")) el.classList.toggle("is-slow", isOn(slow));
  });

  const plays = {
    async hold(el, name, ms) {
      el.classList.add(name);
      await wait(ms + 500);
      el.classList.remove(name);
    },
    hover: (el, ms) => plays.hold(el, "is-hover", ms),
    press: (el, ms) => plays.hold(el, "is-active", ms),
    focus: (el, ms) => plays.hold(el, "is-focus", ms),
    open: (el, ms) => plays.hold(el, "is-open", ms),
    click: (el) => el.click(),
    replay: (el) => el.replaceWith(el.cloneNode(true)),
    close: (el, ms) => closeAndBack(el, ms + 700),
    async expand(el, ms) {
      el.click();
      await wait(ms + 700);
      if (el.ariaExpanded === "true") el.click();
    },
    async next(el, ms) {
      const [first, second] = $$(".dads-tab__tab", el);
      second.click();
      await wait(ms + 700);
      first.click();
    },
    /* 上の見本のダイアログを開く */
    async modal(el, ms) {
      const dialog = $(".plate dialog");
      dialog.classList.toggle("is-slow", isOn(slow));
      dialog.showModal();
      await wait(ms + 700);
      await closeDialog(dialog);
      dialog.classList.remove("is-slow");
    },
    async collapse(el) {
      if (el.ariaExpanded === "true") el.click();
    },
    async current(el, ms) {
      nextCurrent(el);
      await wait(ms + 700);
      nextCurrent(el);
      nextCurrent(el);
    },
    async mark(el, ms) {
      markToc(el, 2);
      await wait(ms + 700);
      markToc(el, 0);
    },
    async month(el, ms) {
      $("[data-js-next-month-button]", el).click();
      await wait(ms + 700);
      $("[data-js-prev-month-button]", el).click();
    },
    async date(el, ms) {
      $$("[data-js-date-button]:enabled", el)[9].click();
      await wait(ms + 700);
      $("[data-js-delete-button]", el).click();
    },
    async choose(el, ms) {
      $$("[data-js-date-button]:enabled", el)[9].click();
      await wait(ms + 700);
      for (const input of $$("input", el)) input.value = "";
    },
    async drag(el, ms) {
      el.dataset.dragover = "true";
      await wait(ms + 900);
      delete el.dataset.dragover;
    },
    async attach(el, ms, name = "領収書.pdf") {
      el.addFiles([new File(["lav".repeat(9000)], name)]);
      await wait(ms + 900);
      el.removeFile(el.files[0]?.id);
    },
    reject: (el, ms) => plays.attach(el, ms, "会議の録画.mov"),
    async grow(el, ms) {
      el.value = 80;
      await wait(ms + 700);
      el.value = 35;
    },
    async finish(el, ms) {
      el.value = 100;
      await wait(ms + 700);
      el.value = 35;
    },
    async appear(el) {
      el.stop();
      await wait(isOn(slow) ? 1500 : 400);
      el.start();
    },
    async flip(el, ms) {
      flip(el);
      await wait(ms + 700);
      flip(el);
    },
  };

  const playCard = async (card) => {
    if (still.matches || card.dataset.busy) return;
    card.dataset.busy = "1";
    /* 「再生」を押したクリックが終わるのを待つ。開いたメニューが、外側のクリックとして閉じるのを防ぐ */
    await wait(0);
    const box = $(".sample", card);
    const { play, on, ease } = card.dataset;
    const duration = card.dataset.ms * (isOn(slow) ? 5 : 1);
    const target = on ? $(on, box) : box.firstElementChild;
    if (play === "release") {
      target.classList.add("is-active");
      await wait(300);
      target.classList.remove("is-active");
    }
    /* 開いてから見せる動き */
    if (play === "collapse" || play === "choose") {
      const button = $("button[aria-expanded]", box);
      if (button.ariaExpanded !== "true") button.click();
      await wait(isOn(slow) ? 3600 : 900);
    }
    const dot = $(".curve g", card);
    dot.animate([{ transform: "none" }, { transform: "translateX(264px)" }], { duration, fill: "forwards" });
    $("circle", dot).animate([{ transform: "none" }, { transform: "translateY(-70px)" }], { duration, easing: ease, fill: "forwards" });
    plays[play]?.(target, duration);
    await wait(duration + 600);
    for (const el of [dot, $("circle", dot)]) for (const a of el.getAnimations()) a.cancel();
    delete card.dataset.busy;
  };
  for (const card of $$(".motion")) $(".motion-text .dads-button", card).addEventListener("click", (e) => e.isTrusted && playCard(card));
};

const { page } = document.body.dataset;
if (page === "index") startIndex();
else if (page !== "start") startComponent(components.find((c) => c.id === page));
