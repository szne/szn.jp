import Image from 'next/image'
import Link from 'next/link'
import styles from './hieda.module.scss'

export const metadata = {
  title: 'Hieda サポート',
  description: 'iPhone・iPad向けフラッシュカード学習アプリ Hieda の使い方とお問い合わせ先。',
  alternates: { canonical: 'https://szn.jp/hieda' },
}

export default function HiedaSupport() {
  return (
    <article className={styles.page} lang='ja'>
      <header className={styles.header}>
        <Image src='/hieda-icon.png' width={64} height={64} alt='' />
        <h1>Hieda サポート</h1>
      </header>
      <p>Hiedaは、iPhoneやiPadで単語や用語を覚えるフラッシュカード学習アプリです。</p>
      <section>
        <h2>Anki教材を取り込む</h2>
        <p>Ankiから教材を .apkg 形式で書き出します。Hiedaの「教材」タブで取り込みボタンを押し、書き出したファイルを選びます。</p>
      </section>
      <section>
        <h2>学習データをバックアップする</h2>
        <p>「設定」からバックアップを書き出せます。端末を変更したりアプリを削除したりする前に、ファイルを保存してください。</p>
      </section>
      <section>
        <h2>お問い合わせ</h2>
        <p><a href='mailto:hi@szn.jp?subject=Hieda'>hi@szn.jp</a></p>
        <p>不具合のご連絡には、端末名、iOSまたはiPadOSのバージョン、起きたことをお書きください。</p>
        <p><Link href='/hieda/privacy'>プライバシーポリシー</Link></p>
      </section>
    </article>
  )
}
