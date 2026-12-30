/*! pray-button | MIT License | https://github.com/szne/pray-button */
// <pray-button>: 押すと画面の下から絵文字が湧くボタン。依存なし・ビルドなし。
// 引数は README.md、サーバーとのやりとりは SPEC.md を参照。
(() => {
  if (!globalThis.customElements || customElements.get('pray-button')) return

  const MAX_PARTICLES = 150 // 画面に同時に出す絵文字の上限
  const MAX_PER_POST = 100 // 1回の送信で足せる数の上限（サーバー側と同じ）
  const CLOSED_DAYS = 30 // data-pray-close で閉じたあと、出さない日数

  const random = (min, max) => min + Math.random() * (max - min)
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  // 家族の絵文字や肌の色つきなど、複数の文字でできた絵文字も1つとして分ける
  const splitEmoji = (text) => {
    const parts = Intl.Segmenter ? [...new Intl.Segmenter().segment(text)].map((s) => s.segment) : [...text]
    return parts.filter((s) => s.trim())
  }

  // ---- 湧かせる -------------------------------------------------------------

  let layer // ページ全体に重ねる1枚。Shadow DOM なのでサイトの CSS と干渉しない
  const getLayer = () => {
    if (!layer) {
      const host = document.createElement('div')
      host.setAttribute('aria-hidden', 'true')
      host.style.cssText =
        'all:initial;position:fixed;inset:0;overflow:hidden;contain:strict;pointer-events:none;z-index:2147483647'
      layer = host.attachShadow({ mode: 'open' })
    }
    if (!layer.host.isConnected) document.body.append(layer.host)
    return layer
  }

  const at = (x, y, rest = '') => `translate(${x}px, ${y}px) translate(-50%, -50%) ${rest}`

  const spawn = (emoji, size, keyframes, options) => {
    const root = getLayer()
    if (root.childElementCount >= MAX_PARTICLES) return
    const el = document.createElement('span')
    el.textContent = emoji
    el.style.cssText = `position:absolute;left:0;top:0;font-size:${size}px;line-height:1;opacity:0;will-change:transform,opacity`
    root.append(el)
    const animation = el.animate(keyframes, options)
    animation.onfinish = animation.oncancel = () => el.remove()
  }

  // 新しい湧き方はここに関数を1つ足すだけ。w, h は画面の大きさ
  const effects = {
    // ふわふわ昇る
    float(emoji, w, h) {
      const x = random(0.05, 0.95) * w
      const top = random(-0.1, 0.45) * h
      const sway = random(20, 60) * pick([-1, 1])
      const step = (t, dx, opacity) => ({
        transform: at(x + dx, h + 50 + (top - h - 50) * t, `rotate(${dx / 3}deg)`),
        opacity,
      })
      spawn(emoji, random(24, 52), [step(0, 0, 1), step(0.33, sway, 1), step(0.66, -sway, 1), step(1, sway, 0)], {
        duration: random(2200, 3800),
        delay: random(0, 250),
        easing: 'ease-out',
      })
    },

    // 下の中央から噴き上がって落ちる
    fountain(emoji, w, h) {
      const drift = random(-0.4, 0.4) * w
      const peak = random(0.5, 0.95) * h
      const spin = random(-360, 360)
      const frames = Array.from({ length: 21 }, (_, i) => {
        const t = i / 20
        return { transform: at(w / 2 + drift * t, h + 50 - peak * 4 * t * (1 - t), `rotate(${spin * t}deg)`), opacity: 1 }
      })
      spawn(emoji, random(24, 48), frames, { duration: random(1500, 2300), delay: random(0, 200) })
    },

    // 泡のようにふくらみながら昇って、はじける
    bubble(emoji, w, h) {
      const x = random(0.05, 0.95) * w
      const end = random(0.15, 0.7) * h
      const wobble = random(8, 24) * pick([-1, 1])
      spawn(
        emoji,
        random(28, 60),
        [
          { transform: at(x, h + 50, 'scale(0.3)'), opacity: 0.9, easing: 'ease-out' },
          { transform: at(x + wobble, (h + end) / 2, 'scale(0.8)'), opacity: 1, offset: 0.5, easing: 'ease-out' },
          { transform: at(x, end, 'scale(1)'), opacity: 1, offset: 0.92 },
          { transform: at(x, end, 'scale(1.6)'), opacity: 0 },
        ],
        { duration: random(2000, 3600), delay: random(0, 300) },
      )
    },

    // 巨大な1つが、ゆっくりせり上がって沈む（amount は無視）
    giant(emoji, w, h) {
      const size = Math.min(w, h) * 0.6
      const x = w / 2 + random(-0.2, 0.2) * w
      // 大きな font-size では絵文字を描けないブラウザがあるので、128px を拡大する
      const scale = `scale(${size / 128})`
      const low = at(x, h + size, scale)
      const high = at(x, h - size * 0.45, scale)
      spawn(
        emoji,
        128,
        [
          { transform: low, opacity: 1, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
          { transform: high, opacity: 1, offset: 0.4 },
          { transform: high, opacity: 1, offset: 0.65, easing: 'ease-in' },
          { transform: low, opacity: 1 },
        ],
        { duration: 2600 },
      )
    },
  }

  const burst = (emojis, effect, amount, button) => {
    if (reducedMotion.matches) {
      // 動きを減らす設定の人には、ボタンの上に1つ出して消すだけ
      const box = button.getBoundingClientRect()
      const transform = at(box.left + box.width / 2, box.top - 20)
      spawn(pick(emojis), 28, [{ transform, opacity: 1 }, { transform, opacity: 0 }], { duration: 900 })
      return
    }
    const run = Object.hasOwn(effects, effect) ? effects[effect] : effects.float
    const times = run === effects.giant ? 1 : amount
    for (let i = 0; i < times; i++) run(pick(emojis), innerWidth, innerHeight)
  }

  // ---- 標準のボタンの見た目（中に <button> を書いたときは使わない） ----------------

  let sheet
  const addDefaultStyle = (root) => {
    if (!sheet) {
      sheet = new CSSStyleSheet()
      // :where() は優先度が0なので、サイト側の CSS で上書きできる
      sheet.replaceSync(`
        :where(button[data-pray-default]) {
          display: inline-flex; align-items: center; gap: 0.5em; padding: 0.5em 1em;
          font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; user-select: none;
          background: color-mix(in srgb, currentColor 6%, transparent);
          border: 1px solid color-mix(in srgb, currentColor 20%, transparent); border-radius: 999px;
        }
        :where(button[data-pray-default]:hover) { background: color-mix(in srgb, currentColor 12%, transparent); }
        :where(button[data-pray-default]:active) { transform: scale(0.95); }
        :where(button[data-pray-default] [data-pray-count]) { font-variant-numeric: tabular-nums; opacity: 0.7; }
        :where(button[data-pray-default] :empty) { display: none; }
      `)
    }
    if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]
  }

  // ---- 要素 -----------------------------------------------------------------

  class PrayButton extends HTMLElement {
    #presses = 0 // この人が、このページで押した回数
    #total = null // サーバーの数（まだ分からなければ null）
    #pending = 0 // まだ送っていない数
    #sending = 0 // 送っている途中の数
    #timer = 0
    #observer = null

    constructor() {
      super()
      this.addEventListener('click', (event) => this.#onClick(event))
    }

    connectedCallback() {
      if (!this.querySelector('button')) this.#createButton()
      document.addEventListener('visibilitychange', this.#onLeave)
      addEventListener('pagehide', this.#onLeave)

      // 数は、画面に入ったときに1回だけ取りに行く
      if (this.#api && this.#total === null && this.getAttribute('count') !== 'pressed') {
        this.#observer = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          this.#observer.disconnect()
          this.#load()
        })
        // 中身が空だと大きさが0で検知できないことがあるので、ボタンを見る
        this.#observer.observe(this.querySelector('button'))
      }
    }

    disconnectedCallback() {
      this.#observer?.disconnect()
      document.removeEventListener('visibilitychange', this.#onLeave)
      removeEventListener('pagehide', this.#onLeave)
      this.#flush()
    }

    // ---- 引数

    get #emoji() {
      return this.getAttribute('emoji')?.trim() || '🙏'
    }

    get #key() {
      return this.getAttribute('key') || location.pathname
    }

    get #api() {
      const value = this.getAttribute('api')
      if (!value) return null
      try {
        const url = new URL(value, location.href)
        return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
      } catch {
        return null
      }
    }

    #number(name, fallback, min, max) {
      const value = parseFloat(this.getAttribute(name))
      return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
    }

    // ---- 押したとき

    #onClick(event) {
      const close = event.target.closest('[data-pray-close]')
      if (close) return this.#closeMessages()

      const button = event.target.closest('button')
      if (!button || button.closest('[data-pray-after]')) return

      this.#presses++
      this.toggleAttribute('data-pressed', true)

      const emojis = splitEmoji(this.getAttribute('burst') || '')
      burst(
        emojis.length ? emojis : [this.#emoji],
        this.getAttribute('effect'),
        Math.round(this.#number('amount', 8, 1, 50)),
        button,
      )
      this.#showMessage()

      if (this.#api) {
        this.#pending++
        this.#showCount()
        this.#schedule()
      }
      this.dispatchEvent(new CustomEvent('pray', { bubbles: true, detail: { presses: this.#presses } }))
    }

    // data-pray-after="回数" のうち、届いた中で一番大きいものだけを出す
    #showMessage() {
      if (this.#isClosed()) return
      const threshold = (el) => Number(el.getAttribute('data-pray-after'))
      const messages = [...this.querySelectorAll('[data-pray-after]')]
      const reached = messages.filter((el) => threshold(el) <= this.#presses).map(threshold)
      if (!reached.length) return
      const current = Math.max(...reached)
      for (const el of messages) el.hidden = threshold(el) !== current
    }

    #closeMessages() {
      for (const el of this.querySelectorAll('[data-pray-after]')) el.hidden = true
      try {
        localStorage.setItem(`pray-button:closed:${this.#key}`, String(Date.now()))
      } catch {} // 保存できない設定でも、押せれば十分
    }

    #isClosed() {
      try {
        const closed = Number(localStorage.getItem(`pray-button:closed:${this.#key}`))
        return Date.now() - closed < CLOSED_DAYS * 86400000
      } catch {
        return false
      }
    }

    // ---- 数

    #showCount() {
      if (this.#total === null) return
      const text = (this.#total + this.#pending + this.#sending).toLocaleString()
      for (const el of this.querySelectorAll('[data-pray-count]')) el.textContent = text
    }

    // 返事が前後しても数が戻らないよう、大きいほうを使う
    #setTotal(count) {
      this.#total = Math.max(this.#total ?? 0, count)
    }

    async #request(url, init) {
      try {
        const response = await fetch(url, { credentials: 'omit', ...init })
        if (!response.ok) return null
        const { count } = await response.json()
        return Number.isSafeInteger(count) && count >= 0 ? count : null
      } catch {
        return null // サーバーが落ちていても、ボタンと演出はそのまま動く
      }
    }

    async #load() {
      const url = this.#api
      if (!url) return
      url.searchParams.set('key', this.#key)
      this.toggleAttribute('data-loading', true)
      const count = await this.#request(url)
      this.toggleAttribute('data-loading', false)
      if (count === null) return
      this.#setTotal(count)
      this.#showCount()
    }

    #schedule() {
      // 押すたびには送らず、flush 秒ぶんをまとめて送る
      this.#timer ||= setTimeout(() => this.#flush(), this.#number('flush', 5, 1, 60) * 1000)
    }

    #onLeave = (event) => {
      if (event.type === 'pagehide' || document.visibilityState === 'hidden') this.#flush()
    }

    async #flush() {
      clearTimeout(this.#timer)
      this.#timer = 0
      const url = this.#api
      const n = Math.min(this.#pending, MAX_PER_POST)
      if (!url || !n) return

      this.#pending -= n
      this.#sending += n
      if (this.#pending) this.#schedule()

      // 本文は文字列（text/plain）なので事前確認の通信が増えない。keepalive はページを離れても送り切るため
      const count = await this.#request(url, {
        method: 'POST',
        body: JSON.stringify({ key: this.#key, n }),
        keepalive: true,
      })

      // 失敗しても再送しない。画面の数だけは減らさない
      this.#sending -= n
      if (count !== null) this.#setTotal(count)
      else if (this.#total !== null) this.#total += n
      this.#showCount()
    }

    // ---- 標準のボタン

    #createButton() {
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute('data-pray-default', '')

      const emoji = document.createElement('span')
      emoji.textContent = this.#emoji
      const label = document.createElement('span')
      label.textContent = this.getAttribute('label') || ''
      const count = document.createElement('span')
      count.setAttribute('data-pray-count', '')

      button.append(emoji, label, count)
      this.prepend(button)
      addDefaultStyle(this.getRootNode())
    }
  }

  customElements.define('pray-button', PrayButton)
})()
