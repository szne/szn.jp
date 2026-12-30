import { defineConfig } from 'astro/config'

// Works articles are written with image paths relative to /works/ (e.g. "my-trademark/V1_b.png")
// and with "#" as the first heading level. Rewrite both so the Markdown stays as it was in the Next.js site.
function remarkWorks() {
  const walk = (node, parent) => {
    if (node.type === 'heading') node.depth = Math.min(node.depth + 1, 6)
    if (node.type === 'image') {
      if (!/^(\/|https?:)/.test(node.url)) node.url = '/works/' + node.url
      if (node.alt && parent?.children) {
        const i = parent.children.indexOf(node)
        const caption = node.alt.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
        parent.children.splice(i + 1, 0, { type: 'html', value: `<span class="imagealt">${caption}</span>` })
      }
    }
    if (node.children) for (const child of [...node.children]) walk(child, node)
  }
  return (tree, file) => {
    // "# Gallery" から次の "#" までの画像は、本文から抜いてロープに吊るす（src/pages/works/[slug].astro）
    const from = tree.children.findIndex((n) => n.type === 'heading' && n.depth === 1 && n.children[0]?.value === 'Gallery')
    if (from >= 0) {
      const next = tree.children.findIndex((n, i) => i > from && n.type === 'heading' && n.depth === 1)
      const section = tree.children.splice(from, (next < 0 ? tree.children.length : next) - from)
      file.data.astro.frontmatter.gallery = section
        .flatMap((n) => n.children ?? [])
        .filter((n) => n.type === 'image')
        .map((n) => ({ src: '/works/' + n.url, alt: n.alt ?? '' }))
    }
    // 大きい見出しには鳥がとまれる
    for (const n of tree.children) {
      if (n.type === 'heading' && n.depth === 1) n.data = { hProperties: { 'data-perch': 1, 'data-at': 0.5, 'data-face': 'left' } }
    }
    walk(tree, null)
  }
}

export default defineConfig({
  site: 'https://szn.jp',
  output: 'static',
  build: { format: 'directory' },
  markdown: { remarkPlugins: [remarkWorks] },
})
