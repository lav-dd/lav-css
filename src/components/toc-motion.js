/*
 * 目次の、読んでいる見出しに印を付ける。スクロールすると、印が次の項目へ滑る。
 * 目次のリンクを押したときは、見出しまでなめらかに動く。
 * 読み込むだけで、href="#id" のリンクがある目次すべてで動く。
 */

function readEntries(toc) {
  return [...toc.querySelectorAll('.dads-link[href^="#"]')].flatMap((link) => {
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return target ? [{ link, target }] : [];
  });
}

/** 画面の上から3割の線を越えた、最後の見出しを選ぶ */
function findCurrent(entries) {
  const line = window.innerHeight * 0.3;
  return entries.findLast(({ target }) => target.getBoundingClientRect().top <= line) ?? entries[0];
}

function update(toc) {
  const list = toc.querySelector(":scope > .dads-list");
  const entries = readEntries(toc);
  if (!list || !entries.length) return;

  const { link: current } = findCurrent(entries);
  for (const { link } of entries) {
    if (link === current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  const { top, height } = current.getBoundingClientRect();
  list.style.setProperty("--_toc-top", `${top - list.getBoundingClientRect().top}px`);
  list.style.setProperty("--_toc-height", `${height}px`);
}

let frame = null;
function schedule() {
  frame ??= requestAnimationFrame(() => {
    frame = null;
    document.querySelectorAll(".dads-toc").forEach(update);
  });
}

addEventListener("scroll", schedule, { capture: true, passive: true });
addEventListener("resize", schedule);
document.fonts.ready.then(schedule);
schedule();

document.addEventListener("click", ({ target }) => {
  const toc = target.closest?.('.dads-toc .dads-link[href^="#"]')?.closest(".dads-toc");
  if (!toc || getComputedStyle(toc).getPropertyValue("--lav-motion").trim() === "0") return;
  const root = document.documentElement;
  root.style.scrollBehavior = "smooth";
  // 移動はこのあとブラウザが始める。始まったら元に戻す
  setTimeout(() => root.style.removeProperty("scroll-behavior"), 100);
});
