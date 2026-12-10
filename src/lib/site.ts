export const siteName = 'suzune'
export const description = "suzune's portfolio"

export const links = [
  { label: 'GitHub', handle: 'szne', href: 'https://github.com/szne' },
  { label: 'Zenn', handle: '@szn', href: 'https://zenn.dev/szn' },
  { label: 'X', handle: '@szn_jp', href: 'https://x.com/szn_jp' },
  { label: 'Bluesky', handle: '@szn.jp', href: 'https://bsky.app/profile/szn.jp' },
]

export const workImage = (image: string) => (image.startsWith('/') ? image : '/works/' + image)
