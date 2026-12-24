/*
 * メガメニューを、薄くなりながら閉じる。mega-menu.js と一緒に読み込むだけで動く。
 * Safariは閉じた面をすぐ消すので、同じ場所に写しを出して薄くする。
 * ほかのブラウザでは mega-menu.css が動かすので、何もしない。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

function leave(menu) {
  const { scrollTop } = menu;
  const copy = document.createElement("div");
  copy.className = menu.className;
  copy.style.cssText = menu.style.cssText;
  copy.popover = "manual";
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("data-positioned", "");
  copy.setAttribute("data-closing", "");
  copy.append(...[...menu.childNodes].map((node) => node.cloneNode(true)));
  for (const element of copy.querySelectorAll("[id]")) element.removeAttribute("id");
  menu.after(copy);

  const fade = () => {
    copy.showPopover();
    copy.scrollTop = scrollTop;
    const style = getComputedStyle(copy);
    const motion = Number.parseFloat(style.getPropertyValue("--lav-motion"));
    copy.animate(
      { opacity: [1, 0], translate: ["0 0", `0 ${-14 * motion}px`] },
      {
        duration: readDuration(style, "--lav-duration-base"),
        easing: style.getPropertyValue("--lav-ease-in-out").trim(),
        fill: "forwards",
      },
    ).onfinish = () => copy.remove();
  };

  try {
    fade();
  } catch {
    // 閉じる途中に別の面を出せないブラウザでは、閉じ終わってから出す
    menu.addEventListener("toggle", () => copy.isConnected && fade(), { once: true });
  }
}

if (!CSS.supports("overlay", "auto")) {
  document.addEventListener(
    "beforetoggle",
    ({ target, newState }) => {
      if (newState === "closed" && target.matches("dads-mega-menu[data-positioned]")) leave(target);
    },
    true,
  );
}
