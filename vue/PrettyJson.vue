<template>
  <div class="pretty-json-container" ref="containerEl" @scroll="onScroll" :style="{ maxHeight: maxHeight }">
    <div v-if="loading" class="json-status">
      <span class="json-spinner"/>
    </div>
    <div v-else-if="error" class="json-status json-error">{{ error }}</div>
    <template v-else>
      <div :style="{ height: totalHeight + 'px', position: 'relative' }">
        <div :style="{ position: 'absolute', top: offsetY + 'px', width: '100%' }">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div
            v-for="(line, i) in visibleLines"
            :key="startIndex + i"
            class="json-line"
            v-html="highlightLine(line) || '&nbsp;'"
          />
        </div>
      </div>
      <div v-if="lines.length > 0" class="json-line-count">{{ lines.length.toLocaleString() }} lines</div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'

const LINE_HEIGHT = 22
const BUFFER = 20

const props = defineProps({
  /** Remote URL to fetch JSON from (streaming, no size limit). */
  url: { type: String, default: null },
  /** Local File object to read (e.g. from an <input type="file">). */
  file: { type: File, default: null },
  /** CSS max-height of the scroll container. */
  maxHeight: { type: String, default: '600px' },
})

const containerEl = ref(null)
const scrollTop = ref(0)
const containerHeight = computed(() => parseInt(props.maxHeight) || 600)
const lines = ref([])
const loading = ref(false)
const error = ref(null)

const totalHeight = computed(() => lines.value.length * LINE_HEIGHT)

const startIndex = computed(() =>
  Math.max(0, Math.floor(scrollTop.value / LINE_HEIGHT) - BUFFER)
)

const endIndex = computed(() => {
  const visibleCount = Math.ceil(containerHeight.value / LINE_HEIGHT)
  return Math.min(lines.value.length, startIndex.value + visibleCount + BUFFER * 2)
})

const visibleLines = computed(() => lines.value.slice(startIndex.value, endIndex.value))
const offsetY = computed(() => startIndex.value * LINE_HEIGHT)

const onScroll = () => {
  if (containerEl.value) scrollTop.value = containerEl.value.scrollTop
}

const resetScroll = () => {
  scrollTop.value = 0
  if (containerEl.value) containerEl.value.scrollTop = 0
}

const loadFromUrl = async (url) => {
  loading.value = true
  error.value = null
  lines.value = []
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    const result = []
    let done = false
    while (!done) {
      const chunk = await reader.read()
      done = chunk.done
      if (chunk.value) buffer += decoder.decode(chunk.value, { stream: !done })
      const split = buffer.split('\n')
      buffer = split.pop()
      for (let i = 0; i < split.length; i++) result.push(split[i])
    }
    if (buffer) result.push(buffer)
    lines.value = result
  } catch (e) {
    error.value = `Error loading file: ${e.message}`
  } finally {
    loading.value = false
  }
}

const loadFromFile = (file) => {
  loading.value = true
  error.value = null
  lines.value = []
  const reader = new FileReader()
  reader.onload = (e) => {
    lines.value = e.target.result.split('\n')
    loading.value = false
  }
  reader.onerror = () => {
    error.value = 'Error reading file'
    loading.value = false
  }
  reader.readAsText(file)
}

const load = () => {
  resetScroll()
  if (props.url) loadFromUrl(props.url)
  else if (props.file) loadFromFile(props.file)
}

watch(() => props.url, (v) => { if (v) load() })
watch(() => props.file, (v) => { if (v) load() })

onMounted(() => {
  load()
})

const highlight = (text) => {
  if (!text) return ''
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return escaped
    .replace(
      /(".*?")(\s*:)?|(\b-?\d+\.?\d*\b)|(true|false|null)/g,
      (match, str, colon, num, keyword) => {
        if (str && colon) return `<span class="json-key">${str}</span>${colon}`
        if (str) return `<span class="json-string">${str}</span>`
        if (num) return `<span class="json-number">${num}</span>`
        if (keyword) return `<span class="json-keyword">${keyword}</span>`
        return match
      }
    )
    .replace(/([{}[\]])/g, '<span class="json-bracket">$1</span>')
    .replace(/([,:])/g, '<span class="json-punctuation">$1</span>')
}

const highlightLine = (line) => highlight(line)
</script>

<style scoped>
.pretty-json-container {
  width: 100%;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: #839496;
  border: 1px solid rgba(0, 0, 0, 0.06);
  padding: 5px 10px;
  border-radius: 5px;
  box-sizing: border-box;
}

.json-line {
  height: 22px;
  line-height: 22px;
  white-space: pre;
}

.json-status {
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.json-spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #268bd2;
  border-radius: 50%;
  animation: json-spin 0.7s linear infinite;
}

@keyframes json-spin {
  to { transform: rotate(360deg); }
}

.json-error {
  color: #d32f2f;
  font-size: 13px;
}

.json-line-count {
  font-size: 11px;
  color: #aaa;
  text-align: right;
  padding-top: 4px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  margin-top: 4px;
}

/* keys → blue */
.pretty-json-container :deep(.json-key)         { color: #268bd2; font-weight: 600; }
/* strings → cyan */
.pretty-json-container :deep(.json-string)      { color: #2aa198; }
/* numbers → magenta */
.pretty-json-container :deep(.json-number)      { color: #d33682; }
/* true / false / null → olive */
.pretty-json-container :deep(.json-keyword)     { color: #859900; font-style: italic; }
/* brackets  {}[]  → gray */
.pretty-json-container :deep(.json-bracket)     { color: #657b83; }
/* commas, colons → light gray */
.pretty-json-container :deep(.json-punctuation) { color: #839496; }
</style>
