// 写真を吊るす洗濯ロープ。たるみと、鳥の重みでの沈み込みを1つの式で決め、ロープの線と写真の高さの両方に使う。
// 揺れはばねの計算で、止まったら処理も止まる。
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const LOAD = 15 // 鳥がとまったときに沈む量（px）

export class Clothesline {
  constructor(el) {
    this.el = el
    this.strip = el.querySelector('ul')
    this.path = el.querySelector('.rope path')
    this.cards = [...this.strip.children].map((card) => ({ card, angle: 0, speed: 0 }))
    this.load = 0 // いまの沈み込み
    this.loadSpeed = 0
    this.target = 0
    this.at = 0.5 // 鳥のいる位置（0〜1）
    this.onmove = null
    let last = this.strip.scrollLeft
    this.strip.addEventListener('scroll', () => {
      const moved = this.strip.scrollLeft - last
      last = this.strip.scrollLeft
      if (!calm.matches) for (const c of this.cards) c.speed += Math.max(-12, Math.min(12, moved)) * 0.2
      this.draw()
      this.wake()
    }, { passive: true })
    this.grab()
  }

  /** マウスでつかんで横に流す。指とトラックパッドはブラウザのスクロールに任せる */
  grab() {
    const { strip } = this
    let from = null
    let dragged = false
    strip.addEventListener('pointerdown', (e) => {
      dragged = false
      if (e.pointerType === 'mouse' && e.button === 0 && strip.scrollWidth > strip.clientWidth) from = { x: e.clientX, left: strip.scrollLeft }
    })
    strip.addEventListener('pointermove', (e) => {
      if (!from) return
      if (!dragged && Math.abs(e.clientX - from.x) > 5) {
        dragged = true
        strip.setPointerCapture(e.pointerId)
        strip.classList.add('is-held')
      }
      if (dragged) strip.scrollLeft = from.left - (e.clientX - from.x)
    })
    const drop = () => {
      from = null
      strip.classList.remove('is-held')
    }
    addEventListener('pointerup', drop)
    strip.addEventListener('pointercancel', drop)
    strip.addEventListener('dragstart', (e) => e.preventDefault())
    // つかんで動かしたあとに、リンクが開かないようにする
    strip.addEventListener('click', (e) => {
      if (!dragged) return
      e.preventDefault()
      e.stopPropagation()
    }, true)
  }

  measure() {
    this.width = this.el.clientWidth
    this.sag = Math.min(34, this.width * 0.03)
    this.thick = parseFloat(getComputedStyle(this.path).strokeWidth)
    this.top = parseFloat(getComputedStyle(this.el).getPropertyValue('--rope-top'))
    for (const c of this.cards) c.left = c.card.offsetLeft + c.card.offsetWidth / 2
    this.draw()
  }

  /** ロープの中心の高さ（ロープの付け根から下向き） */
  y(x) {
    const u = x / this.width
    const pull = u < this.at ? u / this.at : (1 - u) / (1 - this.at)
    return this.sag * 4 * u * (1 - u) + this.load * Math.max(0, pull)
  }

  /** 鳥がとまる場所。まん中寄りの、写真と写真のあいだを選ぶ。写真の左に鳥1羽ぶん空いていれば、希望の位置にそのままとまる */
  perch(origin) {
    const box = this.el.getBoundingClientRect()
    const gaps = this.cards.slice(1).map((c, i) => (c.left + this.cards[i].left) / 2 - this.strip.scrollLeft)
      .filter((x) => x > this.width * 0.2 && x < this.width * 0.8)
    const wish = this.width * Number(this.el.dataset.line)
    const first = this.cards[0]
    const roomy = wish + 130 < first.left - first.card.offsetWidth / 2 - this.strip.scrollLeft
    const x = roomy ? wish : gaps.sort((a, b) => Math.abs(a - wish) - Math.abs(b - wish))[0] ?? wish
    this.at = x / this.width
    this.draw()
    return {
      x: box.left - origin.left + x,
      y: box.top - origin.top + this.top + this.sag * 4 * this.at * (1 - this.at) - this.thick / 2,
      scale: this.thick / 36,
      dir: Number(this.el.dataset.line) > 0.5 ? -1 : 1,
      line: this,
    }
  }

  press() {
    this.target = LOAD
    if (calm.matches) {
      this.load = LOAD
      return this.draw()
    }
    this.loadSpeed += 260
    for (const c of this.cards) c.speed += Math.sign(c.left - this.strip.scrollLeft - this.at * this.width) * 34
    this.wake()
  }

  release() {
    this.target = 0
    this.onmove = null
    if (calm.matches) {
      this.load = 0
      return this.draw()
    }
    this.loadSpeed -= 160
    for (const c of this.cards) c.speed -= Math.sign(c.left - this.strip.scrollLeft - this.at * this.width) * 22
    this.wake()
  }

  wake() {
    if (this.frame || calm.matches) return
    let last
    const tick = (time) => {
      const dt = Math.min(0.032, (time - (last ?? time - 16)) / 1000)
      last = time
      this.loadSpeed += ((this.target - this.load) * 210 - this.loadSpeed * 9) * dt
      this.load += this.loadSpeed * dt
      let energy = Math.abs(this.loadSpeed) + Math.abs(this.target - this.load) * 10
      for (const c of this.cards) {
        c.speed += (-c.angle * 60 - c.speed * 2.6) * dt
        c.angle += c.speed * dt
        energy += Math.abs(c.speed) + Math.abs(c.angle) * 6
      }
      this.draw()
      this.frame = energy > 1.5 ? requestAnimationFrame(tick) : 0
    }
    this.frame = requestAnimationFrame(tick)
  }

  draw() {
    const w = this.width
    const xb = this.at * w
    // 2次曲線に1次の沈み込みを足しただけなので、鳥の左右それぞれを2次ベジェ1本で正確に描ける
    const piece = (a, b, side) => {
      const slope = this.sag * 4 * (1 - (2 * a) / w) / w + this.load * (side < 0 ? 1 / xb : -1 / (w - xb))
      const mid = (a + b) / 2
      return `Q${mid.toFixed(1)},${(this.top + this.y(a) + slope * (mid - a)).toFixed(2)} ${b.toFixed(1)},${(this.top + this.y(b)).toFixed(2)}`
    }
    this.path.setAttribute('d', `M0,${this.top}${piece(0, xb, -1)}${piece(xb, w, 1)}`)
    const scrolled = this.strip.scrollLeft
    for (const c of this.cards) {
      const x = Math.max(0, Math.min(w, c.left - scrolled))
      c.card.style.transform = `translateY(${this.y(x).toFixed(2)}px) rotate(${c.angle.toFixed(2)}deg)`
    }
    this.onmove?.(this.load)
  }
}
