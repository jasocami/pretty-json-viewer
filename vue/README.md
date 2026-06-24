# PrettyJson

A Vue 3 component that renders large JSON files with syntax highlighting and virtual scrolling. Handles files with hundreds of thousands of lines without freezing the browser.

**No dependencies beyond Vue 3.** No Vuetify, no external libraries.

---

## How it works

Instead of rendering all lines at once, the component keeps a fixed-height spacer that gives the scrollbar its correct proportions, and only renders the ~87 lines currently visible in the viewport. Lines outside the visible area do not exist in the DOM.

```
640 000 lines in memory (plain array of strings)
        ↓
   only ~87 divs in the DOM at any moment
        ↓
   empty spacer div maintains the accurate scrollbar
```

On every scroll event the component recalculates which slice of the array is visible and updates the same ~87 nodes in place. Vue diffs the content, not the structure — no node creation or destruction during scroll.

---

## Requirements

- Vue 3

---

## Usage

### From a remote URL

The component fetches the file via the Streams API and processes it line by line. The full file is loaded into memory as an array of strings — only the visible lines are ever in the DOM.

```vue
<PrettyJson url="https://example.com/data.json" />
```

### From a local File object

Pass a `File` object directly (e.g. from an `<input type="file">`).

```vue
<input type="file" @change="file = $event.target.files[0]" />
<PrettyJson :file="file" />
```

### Custom height

```vue
<PrettyJson url="..." max-height="1200px" />
```

---

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `url` | `String` | `null` | Remote URL to fetch JSON from. Mutually exclusive with `file`. |
| `file` | `File` | `null` | Local `File` object to read. Mutually exclusive with `url`. |
| `maxHeight` | `String` | `'600px'` | CSS `max-height` of the scroll container. Must be a `px` value. |

Only one of `url` or `file` should be provided. If both are set, `url` takes priority.

---

## States

| State | What the user sees |
|---|---|
| Loading | Animated spinner centered in the container |
| Error | Red error message with the HTTP status or read error |
| Loaded | Syntax-highlighted JSON with a line count in the footer |

---

## Syntax highlighting

Colors follow the Solarized palette:

| Token | Color |
|---|---|
| Keys | Blue `#268bd2` |
| Strings | Cyan `#2aa198` |
| Numbers | Magenta `#d33682` |
| `true` / `false` / `null` | Olive `#859900` |
| Brackets `{}[]` | Gray `#657b83` |
| Punctuation `,` `:` | Light gray `#839496` |

---

## Virtual scroll internals

```
LINE_HEIGHT = 22px   (fixed, must match the CSS .json-line height)
BUFFER      = 20     (extra lines rendered above and below the viewport)

containerHeight = parseInt(maxHeight)
visibleCount    = ceil(containerHeight / LINE_HEIGHT)      // ~55 for 1200px
rendered        = visibleCount + BUFFER * 2                // ~95 lines max

startIndex = max(0, floor(scrollTop / LINE_HEIGHT) - BUFFER)
endIndex   = min(lines.length, startIndex + visibleCount + BUFFER * 2)
offsetY    = startIndex * LINE_HEIGHT   // absolute position of the rendered block
totalHeight = lines.length * LINE_HEIGHT // height of the empty spacer
```

`containerHeight` is derived from `maxHeight` rather than reading `clientHeight` from the DOM, which avoids the common pitfall of measuring the container before its content has loaded.

---

## Known limitations

- `maxHeight` must be a `px` value. Percentages (`100%`) are not supported for the virtual scroll calculation.
- The highlight regex is line-based and does not handle multi-line strings. It is designed for pretty-printed JSON (one token per line).
- The entire file is loaded into a JavaScript array. For files above ~500 MB the memory footprint may be significant, though the DOM remains light regardless of file size.
