/*
 * ファイルアップロードの一覧とエラーを、増えたときも減ったときもなめらかに伸び縮みさせる。
 * file-upload.js と一緒に読み込むだけで動く。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

const errorHeights = new WeakMap();

function readOptions(element) {
  const style = getComputedStyle(element);
  return {
    duration: readDuration(style, "--lav-duration-slow") * 0.7,
    easing: style.getPropertyValue("--lav-ease-out").trim(),
  };
}

function resize(element, heights, options) {
  const { paddingTop, paddingBottom } = getComputedStyle(element);
  const paddings = (padding) => heights.map((height) => (height ? padding : "0px"));
  return element.animate(
    {
      height: heights.map((height) => `${height}px`),
      paddingTop: paddings(paddingTop),
      paddingBottom: paddings(paddingBottom),
      overflow: ["clip", "clip"],
    },
    options,
  );
}

function enter(item, index) {
  const options = readOptions(item);
  const motion = Number.parseFloat(getComputedStyle(item).getPropertyValue("--lav-motion"));
  resize(item, [0, item.offsetHeight], options);
  for (const child of item.children) {
    child.animate(
      { opacity: [0, 1], translate: [`${-16 * motion}px 0`, "0 0"] },
      { ...options, delay: (60 + index * 60) * motion, fill: "backwards" },
    );
  }
}

/** 外した項目の写しを同じ場所に置き、縮め終えてから消す */
async function leave(list, item, next) {
  const ghost = item.cloneNode(true);
  for (const input of ghost.querySelectorAll("input")) input.remove();
  for (const element of [ghost, ...ghost.querySelectorAll("[id]")]) element.removeAttribute("id");
  ghost.removeAttribute("data-id");
  ghost.setAttribute("data-leaving", "");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  list.insertBefore(ghost, next?.parentNode === list ? next : null);

  const options = { ...readOptions(ghost), fill: "forwards" };
  const shrink = resize(ghost, [ghost.offsetHeight, 0], options);
  ghost.animate({ opacity: [1, 0] }, { ...options, duration: options.duration * 0.6 });
  await shrink.finished;
  ghost.remove();
}

const isItem = (node) =>
  node.matches?.(".dads-file-upload__file-item") && !node.hasAttribute("data-leaving");

const observer = new MutationObserver((records) => {
  const added = [];
  const errors = new Set();

  for (const { target, addedNodes, removedNodes, nextSibling } of records) {
    if (target.matches?.(".dads-file-upload__error-messages")) errors.add(target);
    if (!target.matches?.(".dads-file-upload__file-list")) continue;
    for (const node of removedNodes) if (isItem(node)) leave(target, node, nextSibling);
    added.push(...[...addedNodes].filter((node) => isItem(node) && node.isConnected));
  }

  added.forEach(enter);

  for (const list of errors) {
    const from = errorHeights.get(list) ?? 0;
    for (const animation of list.getAnimations()) animation.cancel();
    const to = list.offsetHeight;
    errorHeights.set(list, to);
    if (from !== to) resize(list, [from, to], readOptions(list));
  }
});

observer.observe(document, { subtree: true, childList: true });
