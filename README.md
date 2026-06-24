# pretty-json-viewer

Lightweight JSON viewer with syntax highlighting and virtual scroll — handles 600k+ lines without freezing the browser. Available as a Vue 3 component and a zero-dependency vanilla JS class.

---

## How it works

Instead of rendering every line in the DOM at once, the viewer keeps only the ~87 lines currently visible in the viewport. A fixed-height spacer gives the scrollbar its correct proportions without any real content behind it. On scroll, the same nodes are reused in place — no creation, no destruction.

```
600 000 lines in memory  →  ~87 divs in the DOM  →  scrollbar reflects the full file
```

---

## Packages

| Package | Description | Requires |
|---------|-------------|---------|
| [vue/](vue/) | Vue 3 single-file component | Vue 3 |
| [vanilla/](vanilla/) | Plain JS class, Bootstrap-style | Nothing |

---

## Vue

```vue
<PrettyJson :url="signedUrl" max-height="1200px" />
<PrettyJson :file="fileObject" />
```

See [vue/README.md](vue/README.md) for full documentation.

---

## Vanilla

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

See [vanilla/README.md](vanilla/README.md) for full documentation.

---

## Syntax highlighting

Colors follow the [Solarized](https://ethanschoonover.com/solarized/) palette.

| Token | Color |
|-------|-------|
| Keys | `#268bd2` blue |
| Strings | `#2aa198` cyan |
| Numbers | `#d33682` magenta |
| `true` / `false` / `null` | `#859900` olive |
| Brackets `{}[]` | `#657b83` gray |
| Punctuation `,` `:` | `#839496` light gray |

---

## Comparison

| | Vue | Vanilla |
|---|---|---|
| Dependencies | Vue 3 | None |
| Data source | `url` prop (streaming) or `file` prop | Caller's responsibility — pass a string to `.render()` |
| Styles | `<style scoped>` | SCSS + compiled CSS |
| DOM updates | Vue virtual DOM | Manual node reuse |

---

## License

MIT
