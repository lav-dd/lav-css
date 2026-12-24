/*
 * カレンダーの月が変わったとき、進んだ向きから日付を滑り込ませる。
 * calendar.js と一緒に読み込むだけで動く。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

/** 並んでいる日付から、年と月を通し番号で読む */
function readMonth(rows) {
  for (const row of rows) {
    const date = row.querySelector("[data-js-date-button]:not(:disabled)");
    if (date) return Number(date.dataset.year) * 12 + Number(date.dataset.month);
  }
  return null;
}

function slide(calendar, tbody, direction) {
  const style = getComputedStyle(calendar);
  const motion = Number.parseFloat(style.getPropertyValue("--lav-motion"));
  const options = {
    duration: readDuration(style, "--lav-duration-slow") * 0.8,
    easing: style.getPropertyValue("--lav-ease-spring").trim(),
    fill: "backwards",
  };
  const enter = (element, distance, delay) =>
    element.animate(
      { opacity: [0, 1], translate: [`${distance * direction * motion}px 0`, "0 0"] },
      { ...options, delay: delay * motion },
    );

  for (const row of tbody.rows) {
    [...row.cells].forEach((cell, column) => {
      const date = cell.querySelector("[data-js-date-button]:not(:disabled)");
      if (date) enter(date, 28, (direction > 0 ? column : 6 - column) * 22);
    });
  }

  const month = calendar.querySelector("[data-js-current-month]");
  if (month) enter(month, 14, 0);
}

const observer = new MutationObserver((records) => {
  const removed = new Map();
  for (const { target, removedNodes } of records) {
    if (!target.matches?.("[data-js-calendar-tbody]")) continue;
    const rows = [...removedNodes].filter((node) => node.localName === "tr");
    removed.set(target, [...(removed.get(target) ?? []), ...rows]);
  }

  for (const [tbody, rows] of removed) {
    const calendar = tbody.closest(".dads-calendar");
    const from = readMonth(rows);
    const to = readMonth(tbody.rows);
    if (!calendar || from === null || to === null || from === to) continue;
    // 日付ピッカーから開く瞬間は、面が出る動きに任せる
    if (calendar.getAnimations().some(({ currentTime }) => !currentTime)) continue;
    slide(calendar, tbody, Math.sign(to - from));
  }
});

observer.observe(document, { subtree: true, childList: true });
