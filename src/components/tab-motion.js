/*
 * タブを切り替えたとき、選択中の印を滑らせ、パネルの枠の高さをなめらかに変える。
 * tab.js か tab-aria.js と一緒に読み込む。切り替えそのものは、そちらが行う。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

const running = new WeakMap();

function findSelected(tabs) {
  return tabs.findIndex((tab) => tab.matches('[aria-selected="true"], [aria-current]'));
}

/** 選択中の印（タブの ::before）の、タブの並びの中での位置と大きさ */
function measureBar(tab, list) {
  const origin = list.getBoundingClientRect();
  const box = tab.getBoundingClientRect();
  const style = getComputedStyle(tab, "::before");
  const [x = 0, y = 0] =
    style.translate === "none" ? [] : style.translate.split(" ").map(Number.parseFloat);
  return {
    x: box.left - origin.left + Number.parseFloat(style.left) + x,
    y: box.top - origin.top + Number.parseFloat(style.top) + y,
    width: style.width,
    height: style.height,
  };
}

function follow(event) {
  const list = event.target.closest?.(".dads-tab__tab")?.closest(".dads-tab__list");
  const panels = list?.closest(".dads-tab")?.querySelector(".dads-tab__panels");
  if (!panels) return;

  const tabs = [...list.querySelectorAll(".dads-tab__tab")];
  const from = findSelected(tabs);
  if (from < 0) return;
  const oldBar = measureBar(tabs[from], list);
  const oldHeight = getComputedStyle(panels).height;

  // タブのスクリプトがパネルを入れ替えたあと、画面に出る前に動きを付ける
  requestAnimationFrame(() => {
    const to = findSelected(tabs);
    if (to < 0 || to === from) return;

    // 途中で切り替えたときは、前の動きを止めてから行き先を測る
    for (const animation of running.get(list) ?? []) animation.cancel();
    panels.style.setProperty("--lav-tab-direction", Math.sign(to - from));

    const style = getComputedStyle(panels);
    const slow = readDuration(style, "--lav-duration-slow");
    const easeOut = style.getPropertyValue("--lav-ease-out").trim();
    const easeSpring = style.getPropertyValue("--lav-ease-spring").trim();
    const bar = measureBar(tabs[to], list);

    running.set(list, [
      tabs[from].animate(
        { opacity: [0, 0] },
        { pseudoElement: "::before", duration: slow * 0.8 },
      ),
      tabs[to].animate(
        {
          opacity: [1, 1],
          scale: ["1", "1"],
          translate: [`${oldBar.x - bar.x}px ${oldBar.y - bar.y}px`, "0px 0px"],
          width: [oldBar.width, bar.width],
          height: [oldBar.height, bar.height],
        },
        { pseudoElement: "::before", duration: slow * 0.8, easing: easeSpring },
      ),
      panels.animate(
        { height: [oldHeight, style.height], overflow: ["clip", "clip"] },
        { duration: slow * 0.7, easing: easeOut },
      ),
    ]);
  });
}

document.addEventListener("click", follow, true);
document.addEventListener("keydown", follow, true);
