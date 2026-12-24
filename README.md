# lav-css

紫色のデザインシステムです。素のCSSで書いていて、タブやカレンダーのように操作がいるコンポーネントにだけJavaScriptを使っています。

クラス名と属性は[デジタル庁デザインシステム（DADS）のHTML版](https://design.digital.go.jp/dads/html/)に合わせました。DADS用に書いたHTMLがあれば、そのまま表示できます。見た目はDADSとはまったく違って、角が丸く、書体は明朝で、開閉やホバーのたびによく動きます。

全部で45種類あり、見本とコード、属性の説明は[一覧サイト](https://lav-dd.github.io/lav-css/)にあります。

個人で作っています。デジタル庁が作ったものでも、公認しているものでもありません。

## 使い方

`<head>` に次の3行を書きます。

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/src/fonts.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/dist/lav.css">
<script type="module" src="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/dist/lav.js"></script>
```

使いたいコンポーネントのHTMLは、一覧サイトからコピーできます。

```html
<button class="dads-button" type="button" data-type="solid-fill" data-size="md">保存する</button>
```

`lav.js` には、全コンポーネントのスクリプトが入っています。ボタンや入力欄しか使わないページなら、読み込まなくてかまいません。

`@main` はいつも最新版を指すので、このリポジトリを変えるとそのまま反映されます。本番のサイトでは `@5a40dae` のように[コミット番号](https://github.com/lav-dd/lav-css/commits/main)を書いて固定してください。

ページの背景と文字色はlavでは付けていません。ダークモードでもコンポーネントと合うように、これも足しておきます。

```css
body {
  background: var(--lav-color-bg);
  color: var(--lav-color-text);
  font-family: var(--font-family-sans);
}
```

### npm

npmには公開していないので、GitHubから入れます。

```sh
npm install github:lav-dd/lav-css
```

```js
import "lav-css/fonts.css";
import "lav-css/lav.css";
import "lav-css/lav.js";
```

`lav.js` はブラウザでしか動きません。Next.jsでは `import "lav-css/lav.js"` の代わりに、次のクライアントコンポーネントを作って `layout.js` に置きます。

```jsx
"use client";
import { useEffect } from "react";

export default function LavScript() {
  useEffect(() => {
    import("lav-css/lav.js");
  }, []);
  return null;
}
```

ボタンだけ使いたいときは、共通の3ファイルと `button.css` を読み込めば足ります。

```js
import "lav-css/tokens.css";
import "lav-css/motion.css";
import "lav-css/utilities.css";
import "lav-css/components/button.css";
```

### ダークモード

端末の設定に合わせて切り替わります。固定するときは `<html>` に `data-theme="light"` か `data-theme="dark"` を付けてください。ほかの要素に付けると、ViteやNext.jsでビルドしたときに効かなくなります。

### アニメーション

コンポーネントのアニメーションは最初から付いています。ページの見出しや一覧には、次のクラスを使えます。

| クラス | 動き |
|---|---|
| `lav-enter` | 表示したときに28px下から出る |
| `lav-stagger` | 子要素が70msずつ遅れて出る。6番目からは同時 |
| `lav-reveal` | スクロールで画面に入ると出る。未対応のブラウザでは最初から見えている |

OSの「視差効果を減らす」がオンの端末では動きません。

iPhoneのSafariでは、ボタンを押している間のアニメーションが出ません。出したい場合は次の1行を足します。

```html
<script>document.addEventListener("touchstart", () => {}, { passive: true });</script>
```

### 対応ブラウザ

`light-dark()` と `popover` を使っているので、2024年5月以降のブラウザが必要です。モーダルダイアログとドロワーを開くボタンは `command` 属性を使っていて、こちらはChrome 135、Safari 26.2、Firefox 144からです。古いブラウザでも開きたいときは、JavaScriptで `showModal()` を呼んでください。

確認しているのはChromeとWebKit（Safariのエンジン）で、Firefoxはまだ試していません。

## 開発

元のCSSとJavaScriptは `src/` にあり、`src/components/` でコンポーネントごとに分けています。`dist/` は `src/` を1ファイルにまとめたものなので、直接は直しません。

`src/` を変えたら、`dist/` を作り直して一緒にコミットします。忘れるとGitHub Actionsの「distの確認」が失敗します。

```sh
npm run build
```

一覧サイトは `site/` です。見本は `site/components.js` に書いてあり、次のコマンドで `site/dist` に組み立てます。`main` にpushすると、GitHub Actionsが公開します。

```sh
node site/build.mjs
python3 -m http.server -d site/dist
```

どちらもNode.jsだけで動きます（22で確認）。

DADSから持ってきたスクリプトは15個あり、12個は元のままです。次の3つは中身を変えたので、DADSの新しい版で上書きしないでください。

- `combobox-select.js`：開いたままスクロールすると一覧がボタンから離れていたので、置き方を変えた。Safariで閉じるときの動きも足した
- `calendar.js`：ボタンに `type="button"` を付けた。元のままだと、フォームの中で日付を押しただけで送信される
- `mega-menu.js`：開いたメニューが、ボタンと一緒にスクロールするようにした

## ライセンス

[MIT](LICENSE)です。DADSのコードを使っている部分の著作権表示は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) にあります。
