/*
 * 日付ピッカーの動き。date-picker.js と一緒に読み込むだけで動く。
 * - カレンダーを、動き終わってから閉じる
 * - カレンダーが画面の右にはみ出すときは、左へずらす
 * - 選んだ日付を、年、月、日の順に入力欄へ落とす
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

function open(popover) {
  popover.removeAttribute("data-closing");
  popover.style.left = "";
  const overflow =
    popover.getBoundingClientRect().right + 8 - document.documentElement.offsetWidth;
  if (overflow > 0) popover.style.left = `${-overflow}px`;
}

async function closeSmoothly(button, popover) {
  const calendar = popover.querySelector(".dads-calendar");
  popover.toggleAttribute("data-closing", true);
  popover.style.display = "block";
  const animations = calendar.getAnimations();
  await Promise.allSettled(animations.map((animation) => animation.finished));

  // 閉じる途中で開き直されたら、何もしない
  const isCurrent = calendar.getAnimations().every((animation) => animations.includes(animation));
  if (button.getAttribute("aria-expanded") === "true" || !isCurrent) return;
  popover.style.display = "none";
  popover.removeAttribute("data-closing");
}

const observer = new MutationObserver((records) => {
  for (const button of new Set(records.map(({ target }) => target))) {
    const popover = button
      .closest(".dads-date-picker")
      ?.querySelector(".dads-date-picker__calendar-popover");
    if (!popover || !button.matches(".dads-date-picker__calendar-button")) continue;
    if (button.getAttribute("aria-expanded") === "true") open(popover);
    else if (!popover.hasAttribute("data-closing")) closeSmoothly(button, popover);
  }
});

observer.observe(document, { subtree: true, attributeFilter: ["aria-expanded"] });

document.addEventListener("date-selected", ({ target, detail }) => {
  const picker = target.closest(".dads-date-picker");
  if (!picker || !detail.date) return;

  const style = getComputedStyle(picker);
  const motion = Number.parseFloat(style.getPropertyValue("--lav-motion"));
  const inputs = picker.querySelectorAll(
    ".dads-date-picker__input, .dads-date-picker__separated-input",
  );
  inputs.forEach((input, index) => {
    input.animate(
      { opacity: [0, 1], translate: [`0 ${-10 * motion}px`, "0 0"] },
      {
        duration: readDuration(style, "--lav-duration-slow") * 0.8,
        delay: index * 70 * motion,
        easing: style.getPropertyValue("--lav-ease-spring").trim(),
        fill: "backwards",
      },
    );
  });
});
