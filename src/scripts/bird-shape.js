// 鳥のロゴを「動かせる線」にしたもの。元のロゴの座標を点の並びで持ち、姿勢に応じて点を動かして path を作り直す。
// 姿勢がすべて 0 のとき、元のロゴ（public/icon.svg）と同じ形になる。

export const VIEW = { w: 501.3, h: 436.13 }
export const FOOT = { x: 238.4, y: 382.5 } // 足の裏の中央（線の太さ込み）
export const STROKE = 36
export const BIRD_H = 376 // 足の裏から頭のてっぺんまで

// [x, y, 頭の動きへの追従, 尾の動きへの追従]。先頭が始点で、以降は3点で1本の曲線
const P = [
  [18.13, 400.48, 0, 1],
  [51.56, 355.03, 0, 0.8], [104.08, 245.5, 0, 0.1], [144.97, 184.7, 0, 0],
  [160.66, 161.38, 0, 0], [249.29, 31.73, 0.9, 0], [293.21, 23.79, 1, 0],
  [337.13, 15.85, 1, 0], [411.2, 44.5, 1, 0], [417.78, 47.03, 1, 0],
  [412.9, 50.2, 1, 0], [378.36, 72.62, 1, 0], [374.22, 82.01, 1, 0],
  [370.09, 91.4, 0.9, 0], [374.5, 194.79, 0.1, 0], [333.13, 245.01, 0, 0],
  [291.76, 295.23, 0, 0], [152.2, 393.6, 0, 0.6], [138.15, 403.48, 0, 0.6],
]
const TOE = [[195.07, 364.49], [281.77, 364.49]]
const NECK = [318, 112]
const RUMP = [190, 250]

const rotate = ([x, y], [cx, cy], deg) => {
  const r = (deg * Math.PI) / 180
  const dx = x - cx
  const dy = y - cy
  return [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)]
}
const mix = (a, b, t) => a + (b - a) * t
const n = (v) => v.toFixed(1)

/**
 * head: 首の傾き（度）、lean: 体の傾き（度）、dip: 体の沈み込み、tail: 尾の振り（度）、tuck: 足のしまい具合（0〜1）
 */
export function bodyPath({ head = 0, lean = 0, dip = 0, tail = 0, tuck = 0 } = {}) {
  const pts = P.map(([x, y, h, t]) => {
    let p = [x, y]
    if (h) p = rotate(p, NECK, head * h)
    if (t) p = rotate(p, RUMP, tail * t)
    p = rotate(p, [FOOT.x, FOOT.y], lean)
    return [p[0], p[1] + dip]
  })
  let d = `M${n(pts[0][0])},${n(pts[0][1])}`
  for (let i = 1; i < pts.length; i += 3) {
    d += `C${pts.slice(i, i + 3).map((p) => `${n(p[0])},${n(p[1])}`).join(' ')}`
  }
  // 足は別の線にする。体の線から折り返してつなぐと、尾の先の角にブラウザーが半円を描くことがある
  const end = pts[pts.length - 1]
  const [heel, toe] = TOE
  if (tuck < 0.98) {
    const at = (p, t) => `${n(mix(p[0], end[0], t))},${n(mix(p[1], end[1], t))}`
    d += `M${at(heel, mix(0.4, 1, tuck))}L${at(heel, tuck)}L${at(toe, tuck)}`
  }
  return d
}

// 羽の付け根2点と、伸ばしきったときの先端。振り上げは背中の線から、振り下ろしはお腹の線から生える
const WING_UP = { a: [221, 80], b: [145, 185], tip: [30, -30] }
const WING_DOWN = { a: [333, 245], b: [247, 322], tip: [300, 455] }

/** 羽。flap は 1 で振り上げ、-1 で振り下ろし。飛ぶ姿勢（head: -26）のときに体の線とつながる */
export function wingPath(flap) {
  const { a, b, tip } = flap > 0 ? WING_UP : WING_DOWN
  const k = Math.abs(flap)
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const t = [mix(mid[0], tip[0], k), mix(mid[1], tip[1], k)]
  // 前の縁だけふくらませる
  const bulge = flap > 0 ? [30 * k, -45 * k] : [45 * k, 10 * k]
  const front = [(a[0] + t[0]) / 2 + bulge[0], (a[1] + t[1]) / 2 + bulge[1]]
  const back = [(b[0] + t[0]) / 2 + bulge[0] * 0.3, (b[1] + t[1]) / 2 + bulge[1] * 0.3]
  return `M${a}Q${n(front[0])},${n(front[1])} ${n(t[0])},${n(t[1])}Q${n(back[0])},${n(back[1])} ${b}`
}
