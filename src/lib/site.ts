export const siteName = 'suzune'
export const description = "suzune's portfolio"

export const mail = 'hi@szn.jp'

export const links = [
  { label: 'GitHub', handle: 'szne', href: 'https://github.com/szne' },
  { label: 'Zenn', handle: '@szn', href: 'https://zenn.dev/szn' },
  { label: 'note', handle: 'szne', href: 'https://note.com/szne' },
  { label: 'X', handle: '@szn_jp', href: 'https://x.com/szn_jp' },
]

export const workImage = (image: string) => (image.startsWith('/') ? image : '/works/' + image)
