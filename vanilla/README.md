# PrettyJson — Vanilla JS

A zero-dependency JSON viewer with syntax highlighting and virtual scrolling.

Works like Bootstrap: include the CSS, include the JS, point it at a `div`, call `.render()` with your data. **The library does not fetch anything** — you bring the data from your own API.

---

## Files

| File | Purpose |
|---|---|
| `pretty-json.js` | The library |
| `pretty-json.scss` | Source styles (compile with Sass) |

---

## Quickstart

```html
<link rel="stylesheet" href="pretty-json.css">
<script src="pretty-json.js"></script>

<div id="viewer"></div>

<script>
  var viewer = new PrettyJson('#viewer', { maxHeight: '1200px' })

  fetch('/api/reports/42')
    .then(function (res) { return res.text() })
    .then(function (text) { viewer.render(text) })
</script>
```

---

## Auto-init with data attributes

Add `data-pj` to any `div` and call `PrettyJson.initAll()` once. The returned array holds one instance per element — call `.render()` on each when your data is ready.

```html
<div id="viewer" data-pj data-pj-max-height="1200px"></div>

<script>
  var instances = PrettyJson.initAll()

  fetch('/api/reports/42')
    .then(function (res) { return res.text() })
    .then(function (text) { instances[0].render(text) })
</script>
```

---

## Constructor

```js
new PrettyJson(element, options)
```

| Parameter           | Type                   | Description                                  |
|---------------------|------------------------|----------------------------------------------|
| `element`           | `string / HTMLElement` | CSS selector or DOM element                  |
| `options.maxHeight` | `string`               | CSS max-height (px only). Default: `'600px'` |

---

## Methods

| Method | Description |
|---|---|
| `render(text)` | Render a JSON string. Call this with data from your API. |
| `clear()` | Clear the viewer. |
| `destroy()` | Remove listeners and restore the element. |
| `PrettyJson.initAll(scope?)` | Init all `[data-pj]` elements. Returns an array of instances. |

---

## Data attributes

| Attribute | Description |
|---|---|
| `data-pj` | Marks the element for `initAll()` |
| `data-pj-max-height` | Max height, e.g. `1200px` |

---

## DOM structure

After calling `.render()` the library produces this inside your `div`:

```
div.pj                    ← your element (gets .pj + max-height)
  div.pj-spacer           ← height = lines × 22px  (accurate scrollbar)
    div.pj-viewport       ← position:absolute, repositioned on scroll
      div.pj-line         ← only ~87 of these exist at any moment
      div.pj-line
      ...
  div.pj-count            ← "640,000 lines"
```

---

## SCSS variables

```scss
$pj-key:       #268bd2;   // object keys
$pj-string:    #2aa198;   // string values
$pj-number:    #d33682;   // numbers
$pj-keyword:   #859900;   // true / false / null
$pj-bracket:   #657b83;   // { } [ ]
$pj-base:      #839496;   // default text / punctuation

@import 'pretty-json';
```

---

## Module formats

```js
const PrettyJson = require('./pretty-json')   // CommonJS
define(['pretty-json'], function (P) { })     // AMD
window.PrettyJson                             // browser global
```
