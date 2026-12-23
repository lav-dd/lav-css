/* 一覧サイトの動作 */
import { components, defaults, highlight } from "./components.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const isOn = (button) => button.getAttribute("aria-checked") === "true";
const setOn = (button, on) => button.setAttribute("aria-checked", String(on));

/* iPhoneのSafariで、押している間の動きを出す */
document.addEventListener("touchstart", () => {}, { passive: true });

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

document.addEventListener("click", async (e) => {
  /* 見本のリンクでは移動しない */
  if (e.target.closest('a[href="#"]')) e.preventDefault();

  /* 見本を閉じたら、少しして戻す */
  const close = e.target.closest(".dads-notification-banner__close");
  if (close) {
    const banner = close.closest(".dads-notification-banner");
    banner.hidden = true;
    await wait(1200);
    banner.hidden = false;
  }

  const copy = e.target.closest("[data-copy]");
  if (copy) {
    const label = $("span", copy);
    try {
      await navigator.clipboard.writeText($("code", copy.parentElement).textContent);
      label.textContent = "コピーしました";
    } catch {
      label.textContent = "コピーできませんでした";
    }
    clearTimeout(copy.timer);
    copy.timer = setTimeout(() => (label.textContent = "コピー"), 1600);
  }
});

/* ---- 一覧 ---- */

const startIndex = () => {
  const grid = $(".grid");
  const tiles = $$(".tile", grid);
  const search = $("#q");
  const auto = $("#auto");

  /* 絞り込み。残ったタイルが、元の場所から滑って移る */
  const filter = () => {
    const cat = $('[name="cat"]:checked').value;
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const before = new Map(tiles.filter((t) => !t.hidden).map((t) => [t, [t.offsetLeft, t.offsetTop]]));
    for (const t of tiles) t.hidden = !((!cat || t.dataset.cat === cat) && words.every((w) => t.dataset.words.includes(w)));
    const shown = tiles.filter((t) => !t.hidden);
    $(".none").textContent = shown.length ? "" : "該当するコンポーネントはありません。";
    if (still.matches) return;
    const style = getComputedStyle(root);
    const duration = parseFloat(style.getPropertyValue("--lav-duration-slow"));
    for (const t of shown) {
      const from = before.get(t);
      if (!from) t.animate([{ opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }], { duration, easing: style.getPropertyValue("--lav-ease-out") });
      else if (from[0] !== t.offsetLeft || from[1] !== t.offsetTop)
        t.animate([{ translate: `${from[0] - t.offsetLeft}px ${from[1] - t.offsetTop}px` }, { translate: "0 0" }], { duration, easing: style.getPropertyValue("--lav-ease-spring") });
    }
  };
  search.addEventListener("input", filter);
  for (const input of $$('[name="cat"]')) input.addEventListener("change", filter);
  if (search.value || !$('[name="cat"][value=""]').checked) filter();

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
      button.textContent = "保存しました";
      await wait(1300);
      button.textContent = "保存する";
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
    "notification-banner": async (t) => {
      const banner = $(".dads-notification-banner", t);
      banner.hidden = true;
      await wait(500);
      banner.hidden = false;
    },
    "chip-label": (t) => restart($(".chips", t)),
    heading: (t) => restart($(".dads-heading", t)),
  };
  /* 自動再生中だけ .is-hover などを付ける要素 */
  const marks = { button: [".dads-button", "is-hover"], card: [".dads-card-example-1", "is-hover"], link: [".dads-link", "is-hover"], select: ["select", "is-open"], "input-text": ["input", "is-focus"], "form-control-label": ["input", "is-focus"], textarea: ["textarea", "is-focus"] };

  const cool = () => {
    run++;
    for (const t of $$(".hot", grid)) {
      t.classList.remove("hot");
      const [selector, name] = marks[t.dataset.tile] ?? [];
      if (selector) $(selector, t).classList.remove(name);
    }
  };
  /* まだ動いていないものを、隣が続かない順で選ぶ */
  const order = ["switch", "card", "button", "checkbox", "notification-banner", "chip-label", "textarea", "radio", "heading", "input-text", "link", "form-control-label", "select"];
  const played = (t) => Number(t.dataset.played ?? order.indexOf(t.dataset.tile) - order.length);
  const step = () => {
    if (document.hidden) return;
    const seen = tiles.filter((t) => {
      const { top, height } = t.getBoundingClientRect();
      const center = top + height / 2;
      return !t.hidden && center > 0 && center < innerHeight;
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
    for (const el of $$("[data-announcer]", grid)) el.setAttribute("aria-live", on ? "off" : el.dataset.announcer);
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
  before.childNodes.forEach((old, i) => {
    const next = after.childNodes[i];
    const target = live.childNodes[i];
    if (old.nodeType !== 1) {
      if (old.data !== next.data) target.data = next.data;
      return;
    }
    if (old.isEqualNode(next)) return;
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
  const code = $(".stage code");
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
    patch(sample, parse(html), parse(next));
    code.innerHTML = highlight(next);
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
    async close(el, ms) {
      el.hidden = true;
      await wait(ms + 700);
      el.hidden = false;
    },
  };

  const playCard = async (card) => {
    if (still.matches || card.dataset.busy) return;
    card.dataset.busy = "1";
    const box = $(".sample", card);
    const { play, on, ease } = card.dataset;
    const duration = card.dataset.ms * (isOn(slow) ? 5 : 1);
    const target = on ? $(on, box) : box.firstElementChild;
    if (play === "release") {
      target.classList.add("is-active");
      await wait(300);
      target.classList.remove("is-active");
    }
    const dot = $(".curve g", card);
    dot.animate([{ transform: "none" }, { transform: "translateX(264px)" }], { duration, fill: "forwards" });
    $("circle", dot).animate([{ transform: "none" }, { transform: "translateY(-70px)" }], { duration, easing: ease, fill: "forwards" });
    plays[play]?.(target, duration);
    await wait(duration + 600);
    for (const el of [dot, $("circle", dot)]) for (const a of el.getAnimations()) a.cancel();
    delete card.dataset.busy;
  };
  for (const card of $$(".motion")) card.addEventListener("click", (e) => e.isTrusted && !e.target.closest(".sample") && playCard(card));
};

const { page } = document.body.dataset;
if (page === "index") startIndex();
else startComponent(components.find((c) => c.id === page));
