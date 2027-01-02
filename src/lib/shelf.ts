// 作品の一覧。トップのロープと、Works のくわしい表の両方に出る。
// 作品を足すときは、合うジャンルの items に1つ足すだけ。ジャンルは、使う場所ではなく作ったものの中身で分ける。並び順は、ロープではこの順、Works では date の新しい順。
// 写真は縦横比 4:5。アプリはアイコンの絵を同じ比率の icon.svg にして載せる。画像がないものは art で絵を指定する（src/components/Picture.astro に描いてある）。
// photo も art もなければ、ロープでは名前だけの小さい札になる。
export interface Item {
  name: string
  note: string
  href: string
  photo?: string
  art?: 'punctuation' | 'pray'
  /** 公開した日（日本時間） */
  date: string
  /** Works に出す説明と、項目ごとの情報 */
  about: string
  specs: Record<string, string>
  /** 作品そのものへのリンク。ロープには最初の1つだけを出す */
  links?: { label: string; href: string }[]
}

export const lines: { genre: string; items: Item[] }[] = [
  {
    genre: 'ツール・サービス',
    items: [
      {
        name: '半鐘',
        note: '放置できないToDoリマインダー',
        href: '/works/hansho/',
        photo: '/works/hansho/icon.svg',
        date: '2026-12-10',
        about: '放っておくほど通知が強くなる、iPhoneのToDoリマインダーです。アカウント登録は不要で、タスクも位置情報も端末の外には送りません。',
        specs: { 種類: 'iPhoneアプリ', 対応: 'iOS 26以降', 使ったもの: 'Swift, SwiftUI, AlarmKit', 価格: '無料' },
        links: [
          { label: 'App Store', href: 'https://apps.apple.com/jp/app/id6845651411' },
          { label: 'hansho.szn.jp', href: 'https://hansho.szn.jp/' },
        ],
      },
      {
        name: 'Soranda',
        note: 'iPhone・iPad用の単語帳アプリ',
        href: '/works/soranda/',
        photo: '/works/soranda/icon.svg',
        date: '2026-12-12',
        about: 'カードをめくって4段階で答えると、次にいつ復習するかが決まります。4択や穴埋めのカードも作れて、Ankiの教材（.apkg）は回答履歴や復習予定ごと取り込めます。',
        specs: { 種類: 'iPhone・iPadアプリ', 対応: 'iOS 18以降', 使ったもの: 'Swift, SwiftUI, FSRS-6', 価格: '無料' },
        links: [
          { label: 'App Store', href: 'https://apps.apple.com/jp/app/id6845820867' },
          { label: 'soranda.szn.jp', href: 'https://soranda.szn.jp/' },
        ],
      },
      {
        name: 'PunctuationToggle',
        note: 'Macの句読点を切り替えるアプリ',
        href: 'https://github.com/szne/PunctuationToggle',
        art: 'punctuation',
        date: '2026-05-29',
        about: 'メニューバーに常駐して、日本語入力の句読点をワンクリックで切り替えます。「、。」「，．」のほか、「，。」「、．」も選べます。',
        specs: { 種類: 'Macアプリ', 対応: 'macOS 13以降（Apple Silicon）', 使ったもの: 'Swift', 価格: '無料' },
      },
      {
        name: 'FeedWindow',
        note: 'XとInstagramを決めた時間だけ開くSafari拡張',
        href: 'https://github.com/szne/FeedWindow',
        photo: '/works/feedwindow/photo.jpg',
        date: '2026-11-17',
        about: 'Xの「おすすめ」とInstagramのリールを、決めた時間と回数だけ見られるようにします。初期設定は1回5分、1日3回です。',
        specs: { 種類: 'Safari拡張機能', 対応: 'macOS 13以降（Apple Silicon）', 使ったもの: 'JavaScript, Swift', ライセンス: 'MIT' },
      },
    ],
  },
  {
    genre: 'データ・コード',
    items: [
      {
        name: 'Kageyu',
        note: '道路を車線単位で記録した地図',
        href: '/works/kageyu/',
        photo: '/works/kageyu/photo.jpg',
        date: '2027-01-02',
        about: '航空写真や交通規制情報から、車線や矢印、交差点内のつながりまで入った道路図面を自動で作っています。いまはベータ版で、日本の道路のレプリカと呼べるくらいにするのが目標です。',
        specs: { 種類: '道路データ、Web地図', 対応: 'OpenDRIVE 1.9', 使ったもの: 'Python, JavaScript, PyTorch, Cloudflare Workers', ライセンス: 'ODbL 1.0（図面）' },
        links: [
          { label: 'kageyu.szn.jp', href: 'https://kageyu.szn.jp/' },
          { label: 'GitHub', href: 'https://github.com/szne/kageyu' },
        ],
      },
      {
        name: 'pray-button',
        note: '押すと🙏が湧くボタン',
        href: 'https://pray.szn.jp',
        art: 'pray',
        date: '2026-12-31',
        about: 'サイトに貼るだけで、押すと画面の下から絵文字が湧くボタンです。何回でも押せます。',
        specs: { 種類: 'Webサイトの部品', 対応: 'JSファイル1つ、依存なし', 使ったもの: 'JavaScript', ライセンス: 'MIT' },
        links: [{ label: 'GitHub', href: 'https://github.com/szne/pray-button' }],
      },
      {
        name: 'Nuxt 3 with Docker',
        note: 'Nuxt 3の開発環境のひな形',
        href: 'https://github.com/szne/Nuxt_3_with_docker',
        date: '2022-03-11',
        about: 'Docker ComposeでNuxt 3の開発環境を構築するものです。',
        specs: { 種類: '開発環境のひな形', 使ったもの: 'Docker, Docker Compose' },
      },
    ],
  },
  {
    genre: 'デザイン',
    items: [
      {
        name: 'suzune 2027',
        note: '改名とサイトのリニューアル',
        href: '/works/suzune-2027/',
        photo: '/works/suzune-2027/photo.jpg',
        date: '2027-01-01',
        about: 'szne から suzune に改名して、このサイトもリニューアルしました。ロゴは鳥の部分だけを残しています。',
        specs: { 種類: 'Webサイト、ロゴ', 使ったもの: 'Astro, Cloudflare Workers' },
        links: [{ label: 'GitHub', href: 'https://github.com/szne/szn.jp' }],
      },
      {
        name: 'szn.jp（旧）',
        note: 'szne のホームページ',
        href: '/works/szn-jp/',
        photo: '/works/szn-jp/photo-old.jpg',
        date: '2024-03-07',
        about: 'ポートフォリオサイト兼、Next.jsの練習用に作ったサイトです。',
        specs: { 種類: 'Webサイト', 使ったもの: 'Next.js' },
        // Astro に移す前の最後の状態
        links: [{ label: 'GitHub', href: 'https://github.com/szne/szn.jp/tree/300d996d4b2b4b5d72b99b0a7f4082609cf2b8da' }],
      },
      {
        name: 'szne\'s logo（旧）',
        note: 'szne のロゴ（3代目）',
        href: '/works/my-trademark/',
        photo: '/works/my-trademark/V3_logo.png',
        date: '2024-02-02',
        about: '没案にしていたスズメのアイコンのたたき台を、3年後に発掘して仕上げました。',
        specs: { 種類: 'ロゴ', 使ったもの: 'Adobe Illustrator' },
      },
    ],
  },
]

export const all = lines.flatMap((line) => line.items)
export const newest = all.toSorted((a, b) => b.date.localeCompare(a.date))

// 1本のロープに吊るすのは5点まで。それを超えたジャンルはロープを増やす
const PER_ROPE = 5
export const ropes = lines.flatMap(({ genre, items }) =>
  Array.from({ length: Math.ceil(items.length / PER_ROPE) }, (_, i) => ({
    genre,
    first: i === 0,
    items: items.slice(i * PER_ROPE, (i + 1) * PER_ROPE),
  })),
)
