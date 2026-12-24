/*
 * メニューリストの子メニューを開閉する。
 * aria-expanded を付けた項目を押すと、すぐ後ろの子メニュー（ul）の高さをなめらかに変え、
 * data-expanded と aria-expanded、子メニューの hidden を切り替える
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

const running = new WeakMap();

export function toggleMenuList(item, expand = item.getAttribute("aria-expanded") !== "true") {
  const list = item.nextElementSibling;
  item.setAttribute("aria-expanded", String(expand));
  item.toggleAttribute("data-expanded", expand);

  // 動いている途中なら、その高さと濃さから続ける
  const style = getComputedStyle(list);
  const from = list.hidden ? { height: "0px", opacity: 0 } : { height: style.height, opacity: style.opacity };
  running.get(list)?.cancel();
  list.hidden = false;
  const to = expand ? { height: style.height, opacity: 1 } : { height: "0px", opacity: 0 };

  const animation = list.animate(
    [
      { ...from, overflow: "clip" },
      { ...to, overflow: "clip" },
    ],
    {
      duration: readDuration(style, "--lav-duration-slow") * 0.7,
      easing: style.getPropertyValue(expand ? "--lav-ease-out" : "--lav-ease-in-out").trim(),
    },
  );
  running.set(list, animation);
  animation.onfinish = () => {
    list.hidden = !expand;
  };
}

document.addEventListener("click", (event) => {
  const item = event.target.closest(".dads-menu-list__item[aria-expanded]");
  if (item?.nextElementSibling?.matches(".dads-menu-list__list")) toggleMenuList(item);
});
