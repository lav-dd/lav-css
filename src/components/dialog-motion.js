/*
 * ドロワーとモーダルダイアログを、閉じる動きが終わってから閉じる。
 * iPhoneのSafariは閉じた <dialog> をその場で消すので、CSSだけでは閉じる動きが見えない。
 * 読み込むだけで、command="close" のボタンとEscキーに反応する。
 * 自分のコードから閉じるときは、dialog.close() の代わりに closeDialog(dialog) を呼ぶ。
 */

export async function closeDialog(dialog, returnValue) {
  if (!dialog.open || dialog.hasAttribute("data-closing")) return;
  dialog.setAttribute("data-closing", "");
  await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
  dialog.close(returnValue);
  // 閉じたあとの画面が出てから外す。先に外すと、CSSの閉じる動きがもう一度始まる
  requestAnimationFrame(() => {
    requestAnimationFrame(() => dialog.removeAttribute("data-closing"));
  });
}

function handleRequest(event) {
  if (event.defaultPrevented) return;
  event.preventDefault();
  closeDialog(event.currentTarget, event.source?.getAttribute("value") ?? undefined);
}

// どちらのイベントも親には伝わらないので、document で先に受け取り、
// 使う側の処理がすべて終わってから動くように、対象の最後に付ける
for (const type of ["command", "cancel"]) {
  document.addEventListener(
    type,
    (event) => {
      if (!event.target.matches(".dads-drawer, .dads-modal-dialog")) return;
      if (type === "command" && !["close", "request-close"].includes(event.command)) return;
      event.target.addEventListener(type, handleRequest, { once: true });
    },
    true,
  );
}
