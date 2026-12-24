# lav-css

紫色で、よく動くデザインシステムです。素のCSSで書いています。クラス名と属性はデジタル庁デザインシステム（DADS）と同じですが、見た目と動きはlav独自です。

個人が作っているもので、デジタル庁が作成・提供するものではありません。

## 今あるもの

- `src/lav.css`：全部をまとめて読み込むファイル
- `src/fonts.css`：書体（Shippori Mincho）をGoogle Fontsから読み込むファイル
- `src/tokens.css`：色、文字、角丸、余白、影、動きのCSS変数
- `src/motion.css`：ふわっと出る、順番に出る、などの動き
- `src/components/`：部品のCSSとJavaScript
- `src/lav.js`：部品のJavaScriptをまとめて読み込むファイル
- `src/tailwind.css`：Tailwind CSS v4で使うための設定
- `dist/`：`src` を1ファイルずつにまとめたもの

| 部品 | ファイル | 主なクラス名 |
|---|---|---|
| ボタン | `button.css` | `dads-button` |
| リンク | `link.css` | `dads-link` |
| 入力欄 | `input-text.css` | `dads-input-text` |
| 入力欄のラベル | `form-control-label.css` | `dads-form-control-label` |
| 選択欄 | `select.css` | `dads-select` |
| 複数行の入力欄 | `textarea.css` | `dads-textarea` |
| チェックボックス | `checkbox.css` | `dads-checkbox` |
| ラジオボタン | `radio.css` | `dads-radio` |
| スイッチ（オン・オフ） | `switch-on-off.css` | `dads-switch-on-off` |
| スイッチ（モードの切り替え） | `switch-mode.css` | `dads-switch-mode` |
| お知らせ枠 | `notification-banner.css` | `dads-notification-banner` |
| 小さなラベル | `chip-label.css` | `dads-chip-label` |
| 見出し | `heading.css` | `dads-heading` |
| カード | `card.css` | `dads-card-example-1` 〜 `6` |
| パンくずリスト | `breadcrumb.css` | `dads-breadcrumb` |
| アコーディオン | `accordion.css` | `dads-accordion` |
| ディスクロージャー | `disclosure.css` | `dads-disclosure` |
| 注釈ブロック | `notice-block.css` | `dads-notice-block` |
| リソースリスト | `resource-list.css` | `dads-resource-list` |
| コンボボックス | `combobox-select.css` | `dads-combobox-select` |
| タブ | `tab.css` | `dads-tab` |
| テーブル | `table.css` | `dads-table` |
| モーダルダイアログ | `modal-dialog.css` | `dads-modal-dialog` |
| ドロワー | `drawer.css` | `dads-drawer` |
| ハンバーガーメニューボタン | `hamburger-menu-button.css` | `dads-hamburger-menu-button`、`dads-hamburger-menu-icon-button` |
| メニューリスト | `menu-list.css` | `dads-menu-list` |
| ステップ表示 | `step-navigation.css` | `dads-step-navigation` |
| 検索ボックス | `search-box.css` | `dads-search-box` |
| ページナビゲーション | `page-navigation.css` | `dads-page-navigation` |
| プログレスインジケーター | `progress-indicator.css` | `dads-progress-indicator` |
| カレンダー | `calendar.css` | `dads-calendar` |
| 日付ピッカー | `date-picker.css` | `dads-date-picker` |
| ファイルアップロード | `file-upload.css` | `dads-file-upload` |
| 水平メニュー | `horizontal-menu.css` | `dads-horizontal-menu` |
| メガメニュー | `mega-menu.css` | `dads-mega-menu` |
| 箇条書きリスト | `list.css` | `dads-list` |
| 目次 | `toc.css` | `dads-toc` |
| カルーセル | `carousel.css`、画像1枚のものは `carousel-single.css` | `dads-carousel` |
| 引用ブロック | `blockquote.css` | `dads-blockquote` |
| 説明リスト | `description-list.css` | `dads-description-list` |
| ディバイダー | `divider.css` | `dads-divider` |
| 画像 | `image.css` | `dads-image` |
| 緊急時バナー | `emergency-banner.css` | `dads-emergency-banner` |
| ユーティリティーリンク | `utility-link.css` | `dads-utility-link` |
| メニューリストボックス | `menu-list-box.css`（中の項目は `menu-list.css`） | `dads-menu-list-box` |
| ランゲージセレクター | `language-selector.css`（`menu-list-box.css` と `menu-list.css` も使う） | `dads-language-selector` |

HTMLの書き方は[DADSのHTML版](https://design.digital.go.jp/dads/html/)と同じです。

### スクリプトが要る部品

次の15個は、DADSのスクリプトです。まとめて読み込むなら `lav.js`、使うものだけなら `src/components/` から選びます。3つだけ中身を変えていて、ほかは元のままです。

- `combobox-select.js`: 面の位置の決め方と、閉じるときの動きを変えています。開いたままスクロールしてもボタンと一緒に動き、Safariでも薄くなりながら閉じます。
- `calendar.js`: ボタンに `type="button"` を補います。DADSのHTMLには `type` がなく、フォームの中で日付や月のボタンを押すと送信されるためです。
- `mega-menu.js`: 開いた面をページの上に置き、ボタンと一緒にスクロールさせます。メニューが画面に固定されているときだけ、面も固定します。

| ファイル | 用途 |
|---|---|
| `switch-on-off.js` | スイッチ（オン・オフ）を動かす |
| `switch-mode.js` | スイッチ（モードの切り替え）を動かす |
| `textarea-counter.js` | 複数行の入力欄の文字数を数える |
| `combobox-select.js` | コンボボックスを開き、選択肢を絞り込む |
| `tab.js` | タブを切り替える（Tabキーで移動） |
| `tab-aria.js` | タブを切り替える（矢印キーで移動） |
| `scroll-shadow.js` | 横にはみ出すテーブルの端に影を付ける |
| `progress-indicator.js` | プログレスインジケーターの値を反映し、読み上げに伝える |
| `calendar.js` | カレンダーを表示し、日付を選ぶ |
| `date-picker.js` | 日付ピッカーの入力欄を動かし、カレンダーを開く（カレンダー付きは `calendar.js` も使う） |
| `file-upload.js` | ファイルを選び、数、大きさ、種類を確かめて一覧に出す |
| `mega-menu.js` | メガメニューの面を、開いたボタンの下に置く |
| `carousel.js` | カルーセルの画像を切り替える |
| `menu-list-box.js` | メニューリストボックスを開閉し、矢印キーで項目を移る |
| `language-selector.js` | ランゲージセレクターを開閉し、矢印キーで項目を移る |

```html
<script type="module" src="src/components/switch-on-off.js"></script>
```

お知らせ枠の「閉じる」には、lavのスクリプト `notification-banner.js` を使います。読み込むだけで、枠の高さが縮み、下の内容がなめらかに上がります。自分のコードから閉じるときは、`closeNotificationBanner(枠の要素)` を呼びます。スクリプトなしで枠に `hidden` を付けたときは、枠が薄くなって消えるだけです。

タブには、lavのスクリプト `tab-motion.js` も用意しています。`tab.js` か `tab-aria.js` と一緒に読み込むと、選択中の印が次のタブまで滑り、パネルの枠の高さが0.4秒ほどで変わります。

ページナビゲーションの数字を書き換えるときは、lavのスクリプト `page-navigation-motion.js` を読み込むと、進んだ向きから数字が滑り込みます。ページの切り替えそのものは、使う側で行います。

カレンダーと日付ピッカーには、lavのスクリプト `calendar-motion.js` と `date-picker-motion.js` があります。`calendar-motion.js` は、月を替えたときに、進んだ向きから日付を滑り込ませます。`date-picker-motion.js` は、カレンダーを動き終わってから閉じ、選んだ日付を入力欄へ順に入れます。画面の右にはみ出すときは、カレンダーを左へずらします。

ファイルアップロードには、lavのスクリプト `file-upload-motion.js` があります。ファイルを足したり外したりすると、一覧とエラーの高さがなめらかに変わります。

メガメニューには、lavのスクリプト `mega-menu-motion.js` があります。Safariでも、薄くなりながら閉じるようになります。ほかのブラウザでは、CSSだけで同じように閉じます。

メニューリストボックスとランゲージセレクターには、lavのスクリプト `menu-list-box-motion.js` があります。面が薄くなりながら閉じ、画面の右にはみ出すときは左へずれます。

カルーセルには、lavのスクリプト `carousel-motion.js` があります。画像が進む向きに滑り、スマートフォンでは指で左右に払っても送れます。

目次には、lavのスクリプト `toc-motion.js` があります。スクロールすると、読んでいる見出しに `aria-current="true"` が付き、左の印がその項目へ滑ります。リンクを押すと、見出しまでなめらかに動きます。

メニューリストの子メニューは、lavのスクリプト `menu-list.js` で開閉できます。親の項目に `aria-expanded` を付け、すぐ後ろに子メニューの `<ul>` を置きます。閉じておくときは `aria-expanded="false"` と、`<ul>` に `hidden` を付けます。

モーダルダイアログとドロワーは `<dialog>` なので、スクリプトなしでも開閉できます。ただ、iPhoneのSafariでは閉じる動きが見えず、すぐ消えます。lavのスクリプト `dialog-motion.js` を読み込むと、動き終わってから閉じます。`command="close"` のボタンとEscキーに反応します。自分のコードから閉じるときは、`dialog.close()` の代わりに `closeDialog(dialog)` を呼びます。

開いている間にページが動かないように、使う側で次のCSSを足します。閉じる途中、Safariでは普通の要素に戻るので、`overflow` や `transform` を付けた要素の中には置かないでください。

```css
html {
  scrollbar-gutter: stable;
}
html:has(:modal) {
  overflow: clip;
  scrollbar-gutter: auto;
}
body:has(:modal) {
  overflow: auto;
  scrollbar-gutter: stable;
}
```

注釈ブロックの `data-color="light-blue"` は、lavでは紫で表示します。

アコーディオンとディスクロージャーは `<details>` なので、スクリプトは要りません。開閉の動きは `::details-content` で付けています。対応していないブラウザでは、動きなしで開閉します。

## 使い方

クラス名と属性は[DADSのHTML版](https://design.digital.go.jp/dads/html/)と同じです。DADS用に書いたHTMLはそのまま使えます。

```html
<button class="dads-button" type="button" data-type="solid-fill" data-size="md">保存する</button>
```

### HTMLで読み込む

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/src/fonts.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/dist/lav.css">
<script type="module" src="https://cdn.jsdelivr.net/gh/lav-dd/lav-css@main/dist/lav.js"></script>
```

`dist` は、`src` の全部品を1ファイルずつにまとめたものです。`lav.js` は、カルーセルやタブなど、スクリプトが要る部品を使うときだけ読み込みます。

`@main` は最新版を指すので、見た目が突然変わることがあります。公開するサイトでは、`@main` の代わりに[コミットの番号](https://github.com/lav-dd/lav-css/commits/main)を書いて固定してください。

### npmで入れる

npmにはまだ公開していないので、GitHubから入れます。

```sh
npm install github:lav-dd/lav-css
```

```js
import "lav-css/fonts.css";
import "lav-css/lav.css";
import "lav-css/lav.js";
```

使う部品だけにするときは、`tokens.css`、`motion.css`、`utilities.css` と、必要な部品を読み込みます。

```js
import "lav-css/tokens.css";
import "lav-css/motion.css";
import "lav-css/utilities.css";
import "lav-css/components/button.css";
```

- `lav.js` はブラウザの中でだけ動きます。Next.jsなど、サーバーでもコードが動く環境では、`useEffect` の中で `import("lav-css/lav.js")` と書きます。
- Viteは、標準の設定では `light-dark()` を古いブラウザ向けに書き換えます。書き換えると、`<html>` 以外に付けた `data-theme` が効きません。避けるには `build.cssTarget` を `["chrome123", "firefox128", "safari17.5"]` にします。

### Tailwind CSSと使う

v4用です。`lav.css` の代わりに `tailwind.css` を読み込みます。

```css
@import "lav-css/fonts.css";
@import "tailwindcss";
@import "lav-css/tailwind.css";
```

`fonts.css` は必ず最初に書きます。後ろに書くと、書体が読み込まれません。

部品は `components` レイヤーに入るので、Tailwindのクラスで上書きできます。

```html
<button class="dads-button mt-4 w-full" type="button" data-type="solid-fill" data-size="md">保存する</button>
```

lavの値も、Tailwindのクラスで使えます。

| 種類 | クラスの例 |
|---|---|
| 紫の段階 | `bg-lav-900`、`text-lav-700`（50〜1200） |
| 役割で選ぶ色 | `bg-lav-surface`、`text-lav-muted`、`border-lav-border` |
| 書体 | `font-lav` |
| 角丸 | `rounded-lav-card`、`rounded-lav-tile`、`rounded-lav-field` |
| 影 | `shadow-lav-rest`、`shadow-lav-lift`、`shadow-lav-glow` |
| 動き | `animate-lav-enter`、`animate-lav-pop`、`animate-lav-drop`、`ease-lav-spring` |

役割で選ぶ色はライトとダークで切り替わるので、`dark:` は要りません。全部の名前は `src/tailwind.css` にあります。

Tailwindは `<p>` や `<ul>` の余白を消します。引用ブロックやモーダルダイアログの中に書いた文章の余白は、`space-y-4` などで付けてください。

### ページの背景と文字色

使う側で指定します。

```css
body {
  background: var(--lav-color-bg);
  color: var(--lav-color-text);
  font-family: var(--font-family-sans);
}
```

### 変数の種類

| 名前 | 内容 |
|---|---|
| `--lav-*` | lav独自。ライトとダークで切り替わる。部品からはこちらを使う |
| `--color-key-*` | 紫の13段階。基準は `--color-key-900`（`#6d3fd9`） |
| そのほか | DADSと同じ名前。灰色、書体、影は値をlav用に変えている |

### 書体

明朝のShippori Minchoです。`fonts.css` を読み込まないと、端末の明朝になります。

変数名の `--font-family-sans` は、DADSの名前に合わせたものです。ほかの書体にするときは、この変数を上書きします。ボタンの文字が上下にずれて見えたら、`--lav-font-shift` も調整してください（`0em` で補正なし）。

### 動き

部品の動きは最初から付いています。ページに足せる動きは次の3つです。

| クラス名 | 動き |
|---|---|
| `lav-enter` | 表示されたときに、下からふわっと出る |
| `lav-stagger` | 直下の子を、1つずつ順番に出す |
| `lav-reveal` | スクロールで見えてきたときに出る。対応していないブラウザでは最初から見える |

速さとはずみ方は `--lav-duration-*` と `--lav-ease-*` で変えられます。端末で動きを減らす設定にしている人には、動きを見せません。

iPhoneのSafariで押している間の動きも見せるには、次の1行を足します。

```html
<script>document.addEventListener("touchstart", () => {}, { passive: true });</script>
```

### ライトとダーク

指定がなければ端末の設定に従います。固定するときは `data-theme` を付けます。

```html
<html data-theme="light">
```

### 対応しているもの

DADSのHTML版（v20261223）にある部品は、全部lavの見た目で使えます。

`light-dark()` に対応したブラウザ（2024年5月以降の主要ブラウザ）が必要です。選択欄の一覧の見た目とスクロールに合わせた動きは、対応しているブラウザでだけ付きます。

## 直すとき

`src` を直したら、`dist` を作り直してから送ります。Node.jsだけで動きます（22で確認）。

```sh
npm run build
```

## 一覧サイト

https://lav-dd.github.io/lav-css/ でコンポーネントの見本を見られます。`main` を更新すると、GitHub Actionsが組み立てて公開します。

中身は `site/` にあります。手元で見るときはNode.jsで組み立てます（22で確認）。追加のパッケージは要りません。

```sh
node site/build.mjs
```

`site/dist` にHTMLができるので、好きなサーバーで開きます。たとえば `python3 -m http.server -d site/dist` です。

見本のHTMLと説明は `site/components.js` に書きます。1つ追加すると、一覧とそのコンポーネントのページの両方に載ります。`src` のCSSはそのまま読み込むので、値を変えたら組み立て直してください。

## ライセンス

[MIT License](LICENSE)。DADS由来の部分は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) を参照してください。
