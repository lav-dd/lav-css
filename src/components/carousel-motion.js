/*
 * カルーセルの画像を、進む向きに滑らせる。指で左右に払っても送れる。
 * carousel.js と一緒に読み込むだけで動く。画像の入れ替えそのものは、そちらが行う。
 */

/** 時間の変数をミリ秒で読む。CSSをまとめるツールは、620ms を .62s に書き換えることがある */
function readDuration(style, name) {
  const value = style.getPropertyValue(name).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

/** 直前の操作で決まった向き（1: 次へ、-1: 前へ）と、指で動かした量 */
const intents = new WeakMap();
const running = new WeakMap();

const readNumber = (node) => Number.parseInt(node?.textContent ?? "", 10);

function readTiming(element) {
  const style = getComputedStyle(element);
  return {
    motion: Number.parseFloat(style.getPropertyValue("--lav-motion")),
    options: {
      duration: readDuration(style, "--lav-duration-slow") * 0.8,
      easing: style.getPropertyValue("--lav-ease-out").trim(),
      fill: "both",
    },
  };
}

/** 画像を、今の画像の枠に重ねて置く。読み上げと操作の対象にはしない */
function overlay(main, image) {
  const layer = document.createElement("div");
  layer.className = "dads-carousel__leaving";
  layer.setAttribute("aria-hidden", "true");
  const container = document.createElement("div");
  container.className = "dads-carousel__image-container";
  container.append(image);
  layer.append(container);
  main.after(layer);
  return layer;
}

function slide(carousel, oldImage, direction, dragged) {
  const main = carousel.querySelector(".dads-carousel__panels .dads-carousel__main");
  const image = main.querySelector("[data-js-main-images]");
  const { motion, options } = readTiming(main);
  const width = main.clientWidth;

  // 滑っている途中で次へ送ったときは、今見えている位置から続ける
  const previous = running.get(carousel);
  const progress = previous?.effect.getComputedTiming().progress ?? 1;
  const start = dragged || (previous ? previous.lavFrom * (1 - progress) : 0);

  const layer = overlay(main, oldImage);
  const from = direction * width + start;
  const frames = (a, b) => (motion ? { translate: [`${a}px 0`, `${b}px 0`] } : { opacity: [1, 0] });
  layer.firstElementChild.animate(frames(start, -direction * width), options).onfinish = () =>
    layer.remove();

  if (!motion) return;
  const enter = image.animate(frames(from, 0), { ...options, fill: "none" });
  enter.lavFrom = from;
  running.set(carousel, enter);
}

function nudge(element, direction) {
  const { motion, options } = readTiming(element);
  element.animate(
    { opacity: [0, 1], translate: [`${20 * direction * motion}px 0`, "0 0"] },
    options,
  );
}

const observer = new MutationObserver((records) => {
  const changes = new Map();
  for (const { target, removedNodes, addedNodes } of records) {
    if (!(target instanceof Element)) continue;
    if (target.matches("[data-js-main-images]")) {
      const image = [...removedNodes].find((node) => node instanceof Element);
      if (image) changes.set(target, { image });
    } else if (target.matches("[data-js-current-number]")) {
      const carousel = target.closest(".dads-carousel");
      changes.set(carousel, {
        difference: readNumber(addedNodes[0]) - readNumber(removedNodes[0]),
      });
    }
  }

  // carousel.js は画像を入れ替えたあとにリンクごと作り直すので、外れたリンクから持ち主をたどる
  for (const { target, removedNodes } of records) {
    if (!(target instanceof Element) || !target.matches("[data-js-main-panel]")) continue;
    const old = [...changes.keys()].find((key) =>
      [...removedNodes].some((node) => node !== key && node.contains(key)),
    );
    const carousel = target.closest(".dads-carousel");
    const difference = changes.get(carousel)?.difference;
    const intent = intents.get(carousel);
    intents.delete(carousel);
    if (!old || !difference) continue;

    const direction = intent?.direction ?? Math.sign(difference);
    slide(carousel, changes.get(old).image, direction, intent?.dragged ?? 0);
    for (const selector of ["[data-js-next-image-container]", "[data-js-current-slide]"]) {
      const element = carousel.querySelector(selector);
      if (element) nudge(element.firstElementChild ?? element, direction);
    }
  }
});

observer.observe(document, { subtree: true, childList: true });

function remember(event) {
  const carousel = event.target.closest?.(".dads-carousel");
  if (!carousel) return;
  const isIn = (selector) => event.target.closest(selector);
  let direction = 0;
  if (event.type === "keydown") {
    if (!isIn("dads-carousel-step-nav")) return;
    if (/^Arrow(Right|Down)$/.test(event.key)) direction = 1;
    if (/^Arrow(Left|Up)$/.test(event.key)) direction = -1;
  } else if (isIn("[data-js-next-slide-button], [data-js-next-button]")) direction = 1;
  else if (isIn("[data-js-prev-slide-button]")) direction = -1;
  if (direction) intents.set(carousel, { direction });
  else intents.delete(carousel);
}

document.addEventListener("click", remember, true);
document.addEventListener("keydown", remember, true);

/* 指で左右に払う */

let drag = null;

function neighbor(carousel, direction) {
  const others = carousel.querySelector("[data-js-slide-container]");
  const slide = direction > 0 ? others?.firstElementChild : others?.lastElementChild;
  const image = slide?.querySelector("picture, img")?.cloneNode(true);
  for (const element of image ? [image, ...image.querySelectorAll("img")] : []) element.alt = "";
  return image;
}

function move(dx) {
  const { carousel, main, image, width } = drag;
  const direction = dx < 0 ? 1 : -1;
  if (drag.direction !== direction) {
    drag.layer?.remove();
    const next = neighbor(carousel, direction);
    drag.layer = next && overlay(main, next);
    drag.direction = direction;
  }
  drag.dx = dx;
  image.style.translate = `${dx}px 0`;
  if (drag.layer) {
    drag.layer.firstElementChild.style.translate = `${direction * width + dx}px 0`;
  }
}

function release(isCancelled) {
  const { carousel, main, image, layer, dx, direction, width, time } = drag;
  const speed = Math.abs(dx) / Math.max(1, performance.now() - time);
  const isSent = !isCancelled && layer && (Math.abs(dx) > width * 0.3 || (speed > 0.35 && Math.abs(dx) > 24));
  image.style.translate = "";

  if (isSent) {
    layer.remove();
    intents.set(carousel, { direction, dragged: dx });
    if (direction > 0) carousel.next();
    else carousel.prev();
    return;
  }

  const { options } = readTiming(main);
  image.animate({ translate: [`${dx}px 0`, "0 0"] }, { ...options, fill: "none" });
  if (!layer) return;
  layer.firstElementChild.animate(
    { translate: [`${direction * width + dx}px 0`, `${direction * width}px 0`] },
    options,
  ).onfinish = () => layer.remove();
}

document.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" || !event.isPrimary) return;
  const main = event.target.closest?.(".dads-carousel__panels .dads-carousel__main");
  const carousel = main?.closest("dads-carousel");
  if (!carousel) return;
  drag = {
    carousel,
    main,
    image: main.querySelector("[data-js-main-images]"),
    width: main.clientWidth,
    id: event.pointerId,
    x: event.clientX,
    time: performance.now(),
    dx: 0,
    isMoving: false,
  };
});

document.addEventListener("pointermove", (event) => {
  if (event.pointerId !== drag?.id) return;
  const dx = event.clientX - drag.x;
  if (!drag.isMoving && Math.abs(dx) < 8) return;
  drag.isMoving = true;
  move(dx);
});

for (const type of ["pointerup", "pointercancel"]) {
  document.addEventListener(type, (event) => {
    if (event.pointerId !== drag?.id) return;
    if (drag.isMoving) {
      release(type === "pointercancel");
      // 払ったあとに、画像のリンクを開かない
      const stop = (click) => {
        click.preventDefault();
        click.stopPropagation();
      };
      addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", stop, true), 50);
    }
    drag = null;
  });
}
