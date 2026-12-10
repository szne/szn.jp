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
  return (tree) => walk(tree, null)
}

export default defineConfig({
  site: 'https://szn.jp',
  output: 'static',
  build: { format: 'directory' },
  markdown: { remarkPlugins: [remarkWorks] },
})
