# lav-css

デジタル庁デザインシステム（DADS）とクラス名の互換を保つ、紫色のデザインシステムです。素のCSSで書いています。

個人が作っているもので、デジタル庁が作成・提供するものではありません。

## 今あるもの

- `src/tokens.css`：色、文字、角丸、余白、影のCSS変数

部品のCSSはこれから追加します。

## 使い方

`src/tokens.css` を読み込み、変数を使います。

```html
<link rel="stylesheet" href="src/tokens.css">
```

```css
.example {
  background: var(--lav-color-surface);
  color: var(--lav-color-text);
  border-radius: var(--lav-radius-card);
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

[DADSのHTML版](https://github.com/digital-go-jp/design-system-example-components-html)の `global.css` の後に読み込むと、キーカラーを使う部品が紫になります。リンクやスイッチなど、青を直接指定している部品は青のままです。DADSの部品はダークに対応していないので、`data-theme="light"` を付けてください。

`light-dark()` に対応したブラウザ（2024年5月以降の主要ブラウザ）が必要です。

## ライセンス

[MIT License](LICENSE)。DADS由来の部分は [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) を参照してください。
