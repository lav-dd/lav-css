# lav-css

デジタル庁デザインシステム（DADS）とクラス名の互換を保つ、紫色のデザインシステムです。素のCSSで書いています。

個人が作っているもので、デジタル庁が作成・提供するものではありません。

## 今あるもの

- `src/lav.css`：全部をまとめて読み込むファイル
- `src/tokens.css`：色、文字、角丸、余白、影のCSS変数
- `src/components/`：部品のCSS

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

HTMLの書き方は[DADSのHTML版](https://design.digital.go.jp/dads/html/)と同じです。

### スクリプトが要る部品

次の3つは、DADSのスクリプトをそのまま入れています。使うものだけ読み込みます。

| ファイル | 用途 |
|---|---|
| `switch-on-off.js` | スイッチ（オン・オフ）を動かす |
| `switch-mode.js` | スイッチ（モードの切り替え）を動かす |
| `textarea-counter.js` | 複数行の入力欄の文字数を数える |

```html
<script type="module" src="src/components/switch-on-off.js"></script>
```

お知らせ枠の「閉じる」ボタンの動きは、DADSと同じく使う側で付けます。

## 使い方

```html
<link rel="stylesheet" href="src/lav.css">

<button class="dads-button" data-type="solid-fill" data-size="md">予約する</button>
```

ページの背景と文字色は、使う側で指定します。

```css
body {
  background: var(--lav-color-bg);
  color: var(--lav-color-text);
}
```

### 変数の種類

| 名前 | 内容 |
|---|---|
| `--lav-*` | lav独自。ライトとダークで切り替わる。部品からはこちらを使う |
| `--color-key-*` | 紫の13段階。基準は `--color-key-900`（`#6d3fd9`） |
| そのほか | DADSと同じ名前。灰色、書体、影は値をlav用に変えている |

### ライトとダーク

指定がなければ端末の設定に従います。固定するときは `data-theme` を付けます。

```html
<html data-theme="light">
```

### DADSの部品と組み合わせる

lavにまだない部品は、[DADSのHTML版](https://github.com/digital-go-jp/design-system-example-components-html)のCSSを一緒に読み込んで使えます。`global.css` の後に `lav.css` を読み込むと、キーカラーを使う部品が紫になります。パンくずリストやアコーディオンなど、青を直接指定している部品は青が残ります。DADSの部品はダークに対応していないので、`data-theme="light"` を付けてください。

`light-dark()` に対応したブラウザ（2024年5月以降の主要ブラウザ）が必要です。

## ライセンス

[MIT License](LICENSE)。DADS由来の部分は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) を参照してください。
