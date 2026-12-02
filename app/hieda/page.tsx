import Image from 'next/image'
import Link from 'next/link'
import FlashcardDemo from './flashcard-demo'
import styles from './hieda.module.scss'

const title = 'Hieda — 覚えたいを、めくろう。'
const description = 'HiedaはiPhone・iPad向けのフラッシュカードアプリ。Ankiの教材（.apkg）を取り込み、学習の続きを始められます。'
const url = 'https://szn.jp/hieda'
const icon = 'https://szn.jp/hieda-icon.png'

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: 'Hieda', type: 'website', images: [icon] },
  twitter: { card: 'summary', title, description, images: [icon] },
}

export default function HiedaHome() {
  return (
    <article className={styles.landing} lang='ja'>
      <nav className={styles.nav} aria-label='Hieda'>
        <a className={styles.brand} href='#hieda'>
          <Image src='/hieda-icon.png' width={36} height={36} alt='' />
          Hieda
        </a>
        <div>
          <a href='#import'>Ankiから移行</a>
          <a href='#support'>サポート</a>
        </div>
      </nav>

      <header className={styles.hero} id='hieda'>
        <div className={styles.heroCopy}>
          <p className={styles.platform}>iPhone・iPad向けフラッシュカード</p>
          <h1>覚えたいを、<br />めくろう。</h1>
          <p className={styles.intro}>単語や用語をカードに。覚え具合に合わせて、次の復習が決まります。Ankiで使っていた教材も取り込めます。</p>
          <a className={styles.primary} href='#import'>Ankiからの移行手順</a>
        </div>
        <FlashcardDemo />
      </header>

      <section className={styles.section} aria-labelledby='features-title'>
        <h2 id='features-title'>自分のペースで覚える</h2>
        <div className={styles.features}>
          <div><h3>覚え具合を4段階で</h3><p>カードをめくって、タップかスワイプで採点。回答履歴から次の復習時期が決まります。</p></div>
          <div><h3>教材ごとに学習量を調整</h3><p>1日の新規・復習枚数を設定できます。学習の傾向は統計で確認できます。</p></div>
          <div><h3>アカウント登録なしで始める</h3><p>教材と進捗は端末に保存されます。端末を替えるときは、バックアップを書き出して移せます。</p></div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.import}`} id='import'>
        <div><h2>Ankiの続きから</h2><p>書き出した <code>.apkg</code> に学習履歴が含まれていれば、カードと一緒に履歴や復習予定も取り込めます。</p></div>
        <ol className={styles.steps}>
          <li>Ankiで教材を <code>.apkg</code> として書き出します。進捗を移す場合は、書き出し時に学習履歴を含めます。</li>
          <li>Hiedaの「教材」タブで取り込みボタンを押し、ファイルを選びます。</li>
          <li>取り込んだ教材を「トップ」から開くと、学習を始められます。</li>
        </ol>
      </section>

      <section className={styles.section} id='support'>
        <h2>サポート</h2>
        <div className={styles.faq}>
          <details><summary>Ankiに戻すことはできますか？</summary><p>教材の詳細から、カードを表裏形式の <code>.apkg</code> として書き出せます。この書き出しには回答履歴や復習予定は含まれません。Hieda同士で進捗を移す場合は、設定からバックアップを書き出せます。</p></details>
          <details><summary>機種変更の前に何をすればいいですか？</summary><p>「設定」からバックアップを書き出します。新しい端末のHiedaでそのファイルを選ぶと、教材、素材、学習履歴、設定を復元できます。</p></details>
          <details><summary>取り込み後の復習日はAnkiと同じですか？</summary><p>取り込み時はファイルに含まれる復習予定を引き継ぎます。次の回答からはHiedaの設定と回答履歴をもとに新しい予定が決まります。</p></details>
        </div>
        <div className={styles.contact}>
          <div><h3>お問い合わせ</h3><p>不具合のご連絡には、端末名、OSのバージョン、起きたことをお書きください。</p></div>
          <a href='mailto:hi@szn.jp?subject=Hieda'>hi@szn.jp</a>
        </div>
        <Link href='/hieda/privacy'>プライバシーポリシー</Link>
      </section>
    </article>
  )
}
