/*
 * メニューリストボックスとランゲージセレクターの面を、薄くなりながら閉じる。
 * 面が画面の右にはみ出すときは、左へずらす。
 * menu-list-box.js か language-selector.js と一緒に読み込むだけで動く。
 */

function placeInView(popup) {
  popup.style.marginLeft = "";
  // 開く動きで縮んでいる間も正しく測れるように、置き場所と幅から求める
  const left = popup.offsetParent.getBoundingClientRect().left + popup.offsetLeft;
  const overflow = left + popup.offsetWidth + 8 - document.documentElement.offsetWidth;
  const shift = Math.min(Math.max(0, overflow), Math.max(0, left - 8));
  popup.style.marginLeft = shift ? `${-shift}px` : "";
  popup.style.setProperty("--_origin", `calc(1.5rem + ${shift}px)`);
}

async function leave(popup) {
  popup.setAttribute("data-closing", "");
  const animations = popup.getAnimations();
  await Promise.allSettled(animations.map((animation) => animation.finished));
  // 閉じる途中で開き直したときは、開いたままにする
  if (popup.hidden) popup.removeAttribute("data-closing");
}

new MutationObserver((records) => {
  const popups = new Set(records.map(({ target }) => target));
  for (const popup of popups) {
    if (!popup.matches(".dads-menu-list-box__popup")) continue;
    if (popup.hidden) {
      leave(popup);
    } else {
      popup.removeAttribute("data-closing");
      placeInView(popup);
    }
  }
}).observe(document, { subtree: true, attributeFilter: ["hidden"] });
