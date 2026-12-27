/*
 * お知らせ枠の「閉じる」。高さを0まで縮めてから hidden を付ける
 * 読み込むだけで、ページ内のすべての「閉じる」ボタンで動く
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

const closing = new WeakSet();

/** 並びの中で、枠と一緒に消える隙間を先に詰めるための相手と量 */
function findGap(banner) {
  const style = getComputedStyle(banner.parentElement);
  const isColumn =
    (style.display.endsWith("flex") && style.flexDirection === "column") ||
    (style.display.endsWith("grid") && !style.gridTemplateColumns.includes(" "));
  const size = isColumn ? Number.parseFloat(style.rowGap) || 0 : 0;
  const siblings = [...banner.parentElement.children];
  const index = siblings.indexOf(banner);
  const isShown = (element) => element.getClientRects().length > 0;
  const next = siblings.slice(index + 1).find(isShown);
  const previous = siblings.slice(0, index).findLast(isShown);
  return { size, target: next ?? previous, side: next ? "marginTop" : "marginBottom" };
}

export async function closeNotificationBanner(banner) {
  if (closing.has(banner) || banner.hidden) return;
  closing.add(banner);

  const style = getComputedStyle(banner);
  const options = {
    duration: readDuration(style, "--lav-duration-slow") * 0.7,
    easing: style.getPropertyValue("--lav-ease-out").trim(),
    fill: "forwards",
  };
  const animations = [
    banner.animate(
      {
        height: [`${banner.offsetHeight}px`, "0px"],
        // 枠線は1pxより細くならず最後に飛ぶので、始めから余白に含めて縮める
        borderBlockWidth: ["0px", "0px"],
        paddingTop: [`calc(${style.paddingTop} + ${style.borderTopWidth})`, "0px"],
        paddingBottom: [`calc(${style.paddingBottom} + ${style.borderBottomWidth})`, "0px"],
        marginBlock: [style.marginBlock, "0px"],
        overflow: ["clip", "clip"],
      },
      options,
    ),
    banner.animate({ opacity: [1, 0] }, { ...options, duration: options.duration * 0.6 }),
  ];

  const gap = findGap(banner);
  if (gap.size && gap.target) {
    const margin = Number.parseFloat(getComputedStyle(gap.target)[gap.side]) || 0;
    animations.push(
      gap.target.animate({ [gap.side]: [`${margin}px`, `${margin - gap.size}px`] }, options),
    );
  }

  await Promise.all(animations.map((animation) => animation.finished));

  // hidden のフェードは済んでいるので、二重に動かさない
  banner.style.transition = "none";
  banner.hidden = true;
  for (const animation of animations) animation.cancel();
  banner.getBoundingClientRect();
  banner.style.transition = "";
  closing.delete(banner);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(
    ".dads-notification-banner__close, .dads-notification-banner__mobile-close",
  );
  const banner = button?.closest(".dads-notification-banner");
  if (banner) closeNotificationBanner(banner);
});
