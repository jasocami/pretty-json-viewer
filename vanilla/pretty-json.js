(function (global) {
  'use strict'

  var LINE_HEIGHT = 22
  var BUFFER      = 20

  // ─── Constructor ────────────────────────────────────────────────────────────

  /**
   * @param {string|HTMLElement} element  CSS selector or DOM element.
   * @param {object}             options
   * @param {string} [options.maxHeight]  CSS max-height (px only). Default: '600px'.
   */
  function PrettyJson(element, options) {
    this._el = typeof element === 'string'
      ? document.querySelector(element)
      : element

    if (!this._el) throw new Error('PrettyJson: element not found')

    this._options  = Object.assign({ maxHeight: '600px' }, options)
    this._lines    = []
    this._scrollTop = 0
    this._spacer   = null
    this._viewport = null
    this._countEl  = null

    this._el.classList.add('pj')
    this._el.style.maxHeight = this._options.maxHeight
    this._el.addEventListener('scroll', this._onScroll.bind(this))
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  /**
   * Render a JSON string. The caller is responsible for fetching the data.
   *
   * @param {string} text  Raw JSON string (pretty-printed, with newlines).
   *
   * @example
   * fetch('/api/reports/42')
   *   .then(function (res) { return res.text() })
   *   .then(function (text) { viewer.render(text) })
   */
  PrettyJson.prototype.render = function (text) {
    this._lines = text ? text.split('\n') : []
    this._scrollTop = 0
    this._el.scrollTop = 0
    this._buildScaffold()
    this._updateViewport()
  }

  /**
   * Clear the viewer content.
   */
  PrettyJson.prototype.clear = function () {
    this._lines = []
    this._scrollTop = 0
    this._el.scrollTop = 0
    this._el.innerHTML = ''
    this._spacer   = null
    this._viewport = null
    this._countEl  = null
  }

  /**
   * Remove event listeners and restore the element to its original state.
   */
  PrettyJson.prototype.destroy = function () {
    this._el.removeEventListener('scroll', this._onScroll.bind(this))
    this._el.classList.remove('pj')
    this._el.style.maxHeight = ''
    this._el.innerHTML = ''
  }

  // ─── Static ──────────────────────────────────────────────────────────────────

  /**
   * Initialize all [data-pj] elements in the document and return an array
   * of PrettyJson instances, one per element.
   *
   * @param  {Document|HTMLElement} [scope]  Root element to search within. Defaults to document.
   * @return {PrettyJson[]}
   *
   * @example
   * // HTML: <div data-pj data-pj-max-height="1200px" id="viewer"></div>
   * var instances = PrettyJson.initAll()
   * instances[0].render(myJsonString)
   */
  PrettyJson.initAll = function (scope) {
    var root = scope || document
    var els  = root.querySelectorAll('[data-pj]')
    var out  = []
    for (var i = 0; i < els.length; i++) {
      var el = els[i]
      out.push(new PrettyJson(el, {
        maxHeight: el.getAttribute('data-pj-max-height') || '600px',
      }))
    }
    return out
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  PrettyJson.prototype._containerHeight = function () {
    return parseInt(this._options.maxHeight) || 600
  }

  PrettyJson.prototype._onScroll = function () {
    this._scrollTop = this._el.scrollTop
    this._updateViewport()
  }

  PrettyJson.prototype._buildScaffold = function () {
    this._el.innerHTML = ''

    this._spacer = document.createElement('div')
    this._spacer.className = 'pj-spacer'
    this._el.appendChild(this._spacer)

    this._viewport = document.createElement('div')
    this._viewport.className = 'pj-viewport'
    this._spacer.appendChild(this._viewport)

    this._countEl = document.createElement('div')
    this._countEl.className = 'pj-count'
    this._el.appendChild(this._countEl)
  }

  PrettyJson.prototype._updateViewport = function () {
    if (!this._viewport) return

    var startIndex   = Math.max(0, Math.floor(this._scrollTop / LINE_HEIGHT) - BUFFER)
    var visibleCount = Math.ceil(this._containerHeight() / LINE_HEIGHT)
    var endIndex     = Math.min(this._lines.length, startIndex + visibleCount + BUFFER * 2)
    var slice        = this._lines.slice(startIndex, endIndex)

    this._spacer.style.height = (this._lines.length * LINE_HEIGHT) + 'px'
    this._viewport.style.top  = (startIndex * LINE_HEIGHT) + 'px'

    // Reuse existing nodes — only add/remove at the edges
    var nodes = this._viewport.children
    while (nodes.length < slice.length) {
      var div = document.createElement('div')
      div.className = 'pj-line'
      this._viewport.appendChild(div)
    }
    while (nodes.length > slice.length) {
      this._viewport.removeChild(this._viewport.lastChild)
    }
    for (var i = 0; i < slice.length; i++) {
      nodes[i].innerHTML = this._highlight(slice[i]) || '&nbsp;'
    }

    this._countEl.textContent = this._lines.length.toLocaleString() + ' lines'
  }

  PrettyJson.prototype._highlight = function (text) {
    if (!text) return ''
    var escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
    return escaped
      .replace(
        /(".*?")(\s*:)?|(\b-?\d+\.?\d*\b)|(true|false|null)/g,
        function (match, str, colon, num, keyword) {
          if (str && colon) return '<span class="pj-key">'     + str     + '</span>' + colon
          if (str)          return '<span class="pj-string">'  + str     + '</span>'
          if (num)          return '<span class="pj-number">'  + num     + '</span>'
          if (keyword)      return '<span class="pj-keyword">' + keyword + '</span>'
          return match
        }
      )
      .replace(/([{}[\]])/g, '<span class="pj-bracket">$1</span>')
      .replace(/([,:])/g,    '<span class="pj-punctuation">$1</span>')
  }

  // ─── Export ─────────────────────────────────────────────────────────────────

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PrettyJson
  } else if (typeof define === 'function' && define.amd) {
    define(function () { return PrettyJson })
  } else {
    global.PrettyJson = PrettyJson
  }

}(typeof globalThis !== 'undefined' ? globalThis : window))
