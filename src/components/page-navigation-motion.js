/*
 * ページナビゲーションの数字が変わったとき、進んだ向きから数字を滑り込ませる。
 * 読み込むだけで動く。数字の書き換えそのものは、使う側で行う。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

const readPage = (text) => Number.parseInt(text.replaceAll(",", ""), 10);

const observer = new MutationObserver((records) => {
  const before = new Map();
  for (const { target, removedNodes, oldValue } of records) {
    const counter = (target.closest ? target : target.parentElement)?.closest(
      ".dads-page-navigation__counter",
    );
    if (!counter || before.has(counter)) continue;
    before.set(counter, readPage(oldValue ?? removedNodes[0]?.textContent ?? ""));
  }

  for (const [counter, from] of before) {
    const direction = Math.sign(readPage(counter.textContent) - from);
    if (!direction) continue;
    const style = getComputedStyle(counter);
    const distance = 14 * direction * Number.parseFloat(style.getPropertyValue("--lav-motion"));
    counter.animate(
      { opacity: [0, 1], translate: [`${distance}px 0`, "0 0"] },
      {
        duration: readDuration(style, "--lav-duration-slow") * 0.7,
        easing: style.getPropertyValue("--lav-ease-spring").trim(),
      },
    );
  }
});

observer.observe(document, {
  subtree: true,
  childList: true,
  characterData: true,
  characterDataOldValue: true,
});
