import Link from 'next/link'
import styles from '../hieda.module.scss'

export const metadata = {
  title: 'Hieda プライバシーポリシー',
  description: 'Hiedaにおける教材と学習データの取り扱い。',
  alternates: { canonical: 'https://szn.jp/hieda/privacy' },
}

export default function HiedaPrivacy() {
  return (
    <article className={styles.page} lang='ja'>
      <h1>Hieda プライバシーポリシー</h1>
      <p>2026年12月2日</p>
      <section>
        <h2>端末に保存するデータ</h2>
        <p>Hiedaは教材、学習履歴、回答内容、復習予定、設定を端末に保存します。通知を許可した場合は、学習記録や設定を使って端末内で通知を予定します。</p>
        <p>開発者への自動送信、広告、トラッキング、アカウント登録はありません。</p>
      </section>
      <section>
        <h2>書き出しと共有</h2>
        <p>教材とバックアップの保存先、共有先は利用者が選びます。クラウドや他社サービスを使う場合は、そのサービスのプライバシーポリシーが適用されます。バックアップには学習履歴と回答内容が含まれます。</p>
      </section>
      <section>
        <h2>データの削除</h2>
        <p>端末の学習データはアプリを削除すると消去されます。外部に書き出したファイルは、保存先で個別に削除できます。</p>
      </section>
      <section>
        <h2>お問い合わせ</h2>
        <p>利用者からメールでいただいた情報は、お問い合わせへの対応に使います。個人の情報が入った教材やバックアップの送付はお控えください。</p>
        <p><a href='mailto:hi@szn.jp?subject=Hieda'>hi@szn.jp</a></p>
        <p><Link href='/hieda'>Hieda サポート</Link></p>
      </section>
    </article>
  )
}
