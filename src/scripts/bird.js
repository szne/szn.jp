// 案内役の鳥。見出しや線の上にとまり、次のとまる場所が画面に入ると飛んでいく。
// ヘッダーにマウスを乗せると左上のサイト名に戻ってきて、離れると元の場所へ飛んでいく（ページの一番上では見出しにとまったまま）。押すとトップページへ。
// ページを移るときは、画面の中の位置を次のページに渡して、そこから次のとまる場所へ飛んでいく。
// とまっている間は文書の一部としてスクロールされるだけなので、処理は首をかしげるときなどにしか走らない。
import { Clothesline } from './clothesline.js'
import { bodyPath, wingPath, STROKE, FOOT, BIRD_H } from './bird-shape.js'

const bird = document.querySelector('.bird')
const stage = document.querySelector('.stage')
const body = bird.querySelector('.bird-body')
const wing = bird.querySelector('.bird-wing')
const spots = [...document.querySelectorAll('[data-perch], [data-rail], [data-line]')]
const ropes = new Map([...document.querySelectorAll('[data-line]')].map((el) => [el, new Clothesline(el)]))
const header = document.querySelector('.stage > header')
const home = header.querySelector('.home')
const calm = matchMedia('(prefers-reduced-motion: reduce)')

const random = (a, b) => a + Math.random() * (b - a)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

// ---- とまる場所 -------------------------------------------------------------

const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

// 文字の、足を置くあたりのインクの上端を測る（ベースラインからの高さ、font-size 比）
function inkTop(char, style, at) {
  const size = 200
  ink.canvas.width = size * 1.6
  ink.canvas.height = size * 1.5
  ink.font = `${style.fontWeight} ${size}px ${style.fontFamily}`
  ink.fillText(char, 20, size * 1.1)
  const width = ink.measureText(char).width
  const x = Math.round(20 + width * at)
  const half = 10
  const { data } = ink.getImageData(x - half, 0, half * 2, ink.canvas.height)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 128) return (size * 1.1 - Math.floor(i / 4 / (half * 2))) / size
  }
  return 0.7
}

// 文字の上の、足を置く位置（画面の左上から）
function onLetter(el, index, at) {
  const style = getComputedStyle(el)
  const range = document.createRange()
  range.setStart(el.firstChild, index)
  range.setEnd(el.firstChild, index + 1)
  const box = range.getBoundingClientRect()
  const mark = document.createElement('span')
  mark.style.cssText = 'display:inline-block;width:0;height:0'
  el.append(mark)
  const baseline = mark.getBoundingClientRect().bottom
  mark.remove()
  const fontSize = parseFloat(style.fontSize)
  return { x: box.left + box.width * at, y: baseline - inkTop(el.textContent[index], style, at) * fontSize, fontSize }
}

/** いま画面の上端が、文書のどこにあるか */
const view = () => -stage.getBoundingClientRect().top

let perches = [] // 文書の中の位置
let roost // ヘッダーのサイト名の上。画面の中の位置
function measure() {
  const origin = stage.getBoundingClientRect()
  for (const rope of ropes.values()) rope.measure()
  perches = spots.map((el) => {
    if (ropes.has(el)) return ropes.get(el).perch(origin)
    if (el.dataset.rail !== undefined) {
      const rail = el.getBoundingClientRect()
      return { x: rail.left - origin.left + rail.width * Number(el.dataset.rail || 0.5), y: rail.top - origin.top, scale: rail.height / STROKE, dir: -1 }
    }
    const narrow = innerWidth < 765
    const { x, y, fontSize } = onLetter(
      el,
      Number((narrow && el.dataset.perchNarrow) || el.dataset.perch),
      Number((narrow && el.dataset.atNarrow) || el.dataset.at),
    )
    const height = el.dataset.hero !== undefined
      ? Math.min(innerHeight * 0.56, innerWidth * 0.72)
      : clamp(fontSize * 0.75, 84, 230)
    return { x: x - origin.left, y: y - origin.top, scale: height / BIRD_H, dir: el.dataset.face === 'left' ? -1 : 1 }
  })
  const { x, y } = onLetter(home, 2, 0.5)
  roost = { x, y, scale: 32 / BIRD_H, dir: 1 }
}

// ---- 描く -------------------------------------------------------------------

const now = { x: 0, y: 0, scale: 1, dir: 1, tilt: 0 }
const rest = { head: 0, lean: 0, dip: 0, tail: 0, tuck: 0 }

function place() {
  const s = now.scale
  // 足の裏の中央を原点にして、向き・傾き・大きさを決める
  bird.style.transform =
    `translate(${now.x}px, ${now.y}px) scale(${s * now.dir}, ${s}) rotate(${now.tilt}deg) translate(${-FOOT.x}px, ${-FOOT.y}px)`
}
const pose = (p) => body.setAttribute('d', bodyPath({ ...rest, ...p }))

let current = 0
let frame = 0
let idleTimer = 0
let busy = false
let flying = false

function run(duration, step) {
  cancelAnimationFrame(frame)
  busy = true
  return new Promise((done) => {
    let start
    const tick = (time) => {
      start ??= time
      const t = clamp((time - start) / duration, 0, 1)
      step(t, time - start)
      if (t < 1) frame = requestAnimationFrame(tick)
      else {
        busy = false
        done()
      }
    }
    frame = requestAnimationFrame(tick)
  })
}

// ---- しぐさ -----------------------------------------------------------------

const hill = (t) => Math.sin(Math.PI * t)
const hold = (t) => clamp(Math.min(t, 1 - t) * 6, 0, 1) // すっと動いて、しばらく止まり、戻る

const gestures = {
  tilt() {
    const angle = random(12, 20) * (Math.random() < 0.7 ? -1 : 0.8)
    return run(random(900, 1600), (t) => pose({ head: angle * hold(t) }))
  },
  peck() {
    return run(620, (t) => {
      const k = Math.abs(Math.sin(t * Math.PI * 2))
      pose({ head: 22 * k, lean: 10 * k, tail: -4 * k })
    })
  },
  wag() {
    return run(520, (t) => pose({ tail: Math.sin(t * Math.PI * 4) * 7 * (1 - t) }))
  },
  async hop(turn = false) {
    const y = now.y
    await run(130, (t) => pose({ dip: 16 * hill(t / 2), lean: 3 * t }))
    await run(300, (t) => {
      now.y = y - hill(t) * 70 * now.scale
      if (turn && t > 0.5) {
        now.dir *= -1
        turn = false
      }
      pose({ dip: 16 * (1 - t), tail: -6 * hill(t) })
      place()
    })
    now.y = y
    place()
    await run(180, (t) => pose({ dip: 12 * hill(t) }))
  },
}

const inView = () => {
  const box = bird.getBoundingClientRect()
  return box.bottom > 0 && box.top < innerHeight
}
const onScreen = () => !document.hidden && inView()

function rouse() {
  clearTimeout(idleTimer)
  if (calm.matches) return
  idleTimer = setTimeout(() => {
    if (!busy && onScreen()) {
      const roll = Math.random()
      if (roll < 0.45) gestures.tilt()
      else if (roll < 0.65) gestures.wag()
      else if (roll < 0.8) gestures.peck()
      else if (!sitting) gestures.hop(roll > 0.93)
    }
    rouse()
  }, random(1600, 4200))
}

// ---- 飛ぶ -------------------------------------------------------------------

let sitting = null // いまとまっているロープ
let homing = false // ヘッダーに戻っている（または戻る途中）

function land(p) {
  const { line, ...spot } = p
  Object.assign(now, spot, { tilt: 0 })
  if (line !== sitting) sitting?.release()
  if (line) {
    // ロープが沈んだり揺れたりする間、鳥も一緒に動く
    line.onmove = (load) => {
      now.y = spot.y + load
      place()
    }
    now.y += line.load
    if (line !== sitting) line.press()
  }
  sitting = line ?? null
  wing.style.opacity = 0
  pose()
  place()
}

// 鳥がいる区画の配色（data-tone）にページ全体を合わせる
function paint() {
  document.documentElement.dataset.tone = spots[current].closest('[data-tone]').dataset.tone
  // 大きなサイト名が見えている間は、ヘッダーの小さいサイト名を出さない
  header.classList.toggle('is-quiet', !homing && spots[current].dataset.hero !== undefined)
}

// ヘッダーにいる間は画面に固定し、それ以外では文書の一部としてスクロールさせる
function pin(on) {
  if (bird.classList.contains('is-pinned') === on) return
  bird.classList.toggle('is-pinned', on)
  now.y += on ? -view() : view()
}

const target = () => (homing ? { ...roost, y: roost.y + view() } : perches[current])

function settle() {
  pin(false)
  land(target())
  pin(homing)
  bird.classList.toggle('is-over', homing)
  place()
}

function fly() {
  paint()
  let to = target()
  sitting?.release()
  sitting = null
  if (calm.matches) return settle()
  pin(false)
  if (homing) bird.classList.add('is-over')

  const top = view()
  const size = now.scale * BIRD_H
  // 大きくスクロールして画面の外に置いてきたときは、画面のすぐ外から飛んでくる
  const from = { ...now, y: clamp(now.y, top - 20, top + innerHeight + size) }
  const dist = Math.hypot(to.x - from.x, to.y - from.y)
  const heading = Math.abs(to.x - from.x) < 40 ? to.dir : Math.sign(to.x - from.x)
  const lift = clamp(dist * 0.25, 60, 220)
  const midX = mix(from.x, to.x, 0.45)

  const arriving = from.x > innerWidth
  flying = true
  run(arriving ? 1700 : clamp(dist * 0.9, 750, 1350), (t, ms) => {
    to = target() // 飛んでいる間に配置が変わったら、新しい位置へ向かう
    const k = inOut(t)
    const spread = clamp(Math.min(t * 7, (1 - t) * 6), 0, 1)
    // 飛んでいる間もスクロールは続くので、出発点は画面に付いて動かし、上端からはみ出さないようにする
    const above = view()
    const fromY = from.y - top + above
    const midY = Math.min(fromY, to.y) - lift * 0.4
    now.x = (1 - k) ** 2 * from.x + 2 * (1 - k) * k * midX + k * k * to.x
    now.y = (1 - k) ** 2 * fromY + 2 * (1 - k) * k * midY + k * k * to.y
    now.scale = mix(from.scale, to.scale, k)
    now.y = Math.max(now.y, Math.min(to.y, above + now.scale * BIRD_H * 0.9))
    now.dir = t > 0.9 ? to.dir : heading
    now.tilt = 34 * spread
    wing.setAttribute('d', wingPath(Math.cos(ms / (arriving ? 48 : 34))))
    wing.style.opacity = spread > 0.25 ? 1 : 0
    pose({ tuck: spread, head: -26 * spread })
    place()
  }).then(() => {
    flying = false
    settle()
    run(260, (t) => pose({ dip: 18 * hill(t) * (1 - t * 0.4), tail: 5 * hill(t) }))
  })
}

// ---- 進行 -------------------------------------------------------------------

let ready = false // 最初に飛び立つまでは、とまる場所を選び直さない

function pick() {
  const top = view()
  // ページの一番上では、次にとまる場所が見えていても最初の見出しへ
  if (top < 40) return 0
  const line = top + innerHeight * 0.78
  let index = 0
  perches.forEach((p, i) => {
    if (p.y < line) index = i
  })
  // ページの一番下まで来たら、必ず最後の見出しへ
  if (top + innerHeight >= stage.offsetHeight - 4) index = perches.length - 1
  return index
}

/** ページの最初の見出しが見えているか。その間はヘッダーに呼ばれても動かない */
const atTop = (index = current) => index === 0 && perches[0].y > view() + header.getBoundingClientRect().bottom

function choose() {
  if (!ready) return
  const index = pick()
  // ヘッダーにいるまま一番上まで戻ったら、見出しへ
  if (homing && atTop(index)) {
    homing = false
    current = index
    return fly()
  }
  if (index === current) return
  current = index
  if (homing) paint()
  else fly()
}

let queued = false
addEventListener('scroll', () => {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    choose()
  })
}, { passive: true })

function reset() {
  if (!ready) return
  measure()
  if (!flying) {
    cancelAnimationFrame(frame)
    busy = false
    settle()
  }
  paint()
  choose()
}
let width = innerWidth
let resizeTimer
new ResizeObserver(() => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(reset, 120)
}).observe(stage)
addEventListener('resize', () => {
  // スマホのアドレスバーの出入り（高さだけの変化）では動かさない
  if (innerWidth === width) return
  width = innerWidth
  reset()
})

// ---- 配色 -------------------------------------------------------------------

const root = document.documentElement
const isDark = () => getComputedStyle(root).colorScheme === 'dark' ||
  (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)

function toggleTheme(button) {
  const next = isDark() ? 'light' : 'dark'
  const apply = () => {
    // 円で切り替えるので、色の変化そのものは一瞬で終わらせる
    root.classList.add('no-fade')
    root.dataset.theme = next
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-fade')))
    try { localStorage.setItem('theme', next) } catch {}
  }
  if (!document.startViewTransition || calm.matches) return apply()
  // 押したボタンから新しい色が広がる
  const box = button.getBoundingClientRect()
  const x = clamp(box.left + box.width / 2, 0, innerWidth)
  const y = clamp(box.top + box.height / 2, 0, innerHeight)
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.classList.add('is-wiping')
  const wipe = document.startViewTransition(apply)
  wipe.finished.finally(() => root.classList.remove('is-wiping'))
  wipe.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.3,0,.1,1)', pseudoElement: '::view-transition-new(root)' },
    )
  }).catch(() => {})
}

for (const button of document.querySelectorAll('[data-theme-toggle]')) button.addEventListener('click', () => toggleTheme(button))

// ---- ヘッダーに戻る・トップへ ------------------------------------------------

let hoverTimer
function call(back, delay) {
  clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => {
    if (homing === back || (back && atTop())) return
    homing = back
    fly()
  }, delay)
}
const mouse = (run) => (e) => { if (e.pointerType === 'mouse') run() }
header.addEventListener('pointerenter', mouse(() => call(true, 90)))
header.addEventListener('pointerleave', mouse(() => call(false, 500)))
// 戻ってきた鳥はヘッダーの上に重なっているので、鳥の上にいる間もヘッダーの中とみなす
bird.addEventListener('pointerenter', mouse(() => { if (homing) call(true, 0) }))
bird.addEventListener('pointerleave', mouse(() => { if (homing) call(false, 500) }))

for (const link of [bird, home]) {
  link.addEventListener('click', (e) => {
    if (location.pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (scrollY > 4) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' })
    else if (!busy && !calm.matches) gestures.hop()
  })
}

// ---- ページを移る ------------------------------------------------------------
// 受け取った位置に鳥を出すところまでは、最初の描画に間に合うように Site.astro の短いスクリプトが行う

function leave() {
  if (calm.matches || !ready || !inView()) return false
  const y = now.y - (bird.classList.contains('is-pinned') ? 0 : view())
  const { x, scale, dir } = now
  const css = `translate(${x}px, ${y}px) scale(${scale * dir}, ${scale}) translate(${-FOOT.x}px, ${-FOOT.y}px)`
  try { sessionStorage.setItem('bird', JSON.stringify({ x, y, scale, dir, homing, css, at: Date.now() })) } catch {}
  return true
}
addEventListener('pageswap', (e) => {
  // ページが重なって切り替わる間、鳥だけは別に扱って画面に残す
  if (e.viewTransition && leave()) bird.style.viewTransitionName = 'bird'
})
addEventListener('pagehide', leave)

function arrive() {
  let from = null
  try {
    from = JSON.parse(sessionStorage.getItem('bird'))
    sessionStorage.removeItem('bird')
  } catch {}
  if (!from || calm.matches || Date.now() - from.at > 10000) return false
  sitting?.release()
  sitting = null
  const { x, y, scale, dir } = from
  Object.assign(now, { x, y, scale, dir, tilt: 0 })
  homing = from.homing
  bird.classList.add('is-pinned', 'is-ready')
  bird.classList.toggle('is-over', homing)
  wing.style.opacity = 0
  pose()
  place()
  // ヘッダーにいたまま移ってきたら、マウスがヘッダーの外で動いたときに飛び立つ
  if (homing) {
    const check = (e) => {
      if (header.contains(e.target) || bird.contains(e.target)) return
      removeEventListener('pointermove', check)
      call(false, 200)
    }
    addEventListener('pointermove', check)
  }
  return true
}

async function depart() {
  await new Promise(requestAnimationFrame)
  await window.revealing
  ready = true
  measure()
  current = pick()
  if (atTop()) homing = false
  if (homing) {
    paint()
    settle()
  } else fly()
}

// 「戻る」で、前のページがそのままの状態で出てきたとき
addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  bird.style.viewTransitionName = ''
  cancelAnimationFrame(frame)
  busy = flying = false
  if (arrive()) depart()
  else reset()
})

// ---- はじめ -----------------------------------------------------------------

const handed = arrive()

const style = getComputedStyle(home)
const fonts = [home, ...spots.filter((el) => el.dataset.perch)].map((el) =>
  document.fonts.load(`${style.fontWeight} 100px ${style.fontFamily}`, el.textContent))
Promise.race([Promise.all(fonts), new Promise((done) => setTimeout(done, 2500))]).catch(() => {}).then(() => {
  if (handed) return depart().then(rouse)
  ready = true
  measure()
  paint()
  bird.classList.add('is-ready')
  if (calm.matches || scrollY > innerHeight * 0.3) {
    settle()
  } else {
    // 右上の遠くから飛んできて、見出しの上に降り立つ
    Object.assign(now, { x: innerWidth + 80, y: innerHeight * 0.12, scale: perches[0].scale * 0.2, dir: -1, tilt: 0 })
    fly()
  }
  choose()
  rouse()
})
