'use client'

import { useState } from 'react'
import styles from './hieda.module.scss'

const examples = [
  { word: 'retain', answer: '保持する', example: 'retain information', translation: '情報を保持する' },
  { word: 'infer', answer: '推論する', example: 'infer from the data', translation: 'データから推論する' },
  { word: 'allocate', answer: '割り当てる', example: 'allocate resources', translation: '資源を割り当てる' },
]

export default function FlashcardDemo() {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const card = examples[index]

  function advance() {
    setIndex((index + 1) % examples.length)
    setRevealed(false)
  }

  return (
    <div className={styles.demo}>
      <div className={styles.demoTop}><span>カードを試す</span><span>{index + 1} / {examples.length}</span></div>
      <button
        type='button'
        className={styles.demoCard}
        aria-label={revealed ? '問題に戻す' : '答えを表示'}
        aria-pressed={revealed}
        onClick={() => setRevealed(!revealed)}
      >
        <span className={styles.demoFace} aria-hidden='true'>
          <span className={styles.demoLang}>{revealed ? '日本語' : '英語'}</span>
          <span className={styles.demoWord} lang={revealed ? 'ja' : 'en'}>{revealed ? card.answer : card.word}</span>
          <span className={styles.demoHint}>{revealed ? card.translation : card.example}</span>
        </span>
        <span aria-hidden='true' className={styles.demoAction}>{revealed ? '問題に戻す' : '答えを表示'}</span>
      </button>
      <div className={styles.srOnly} role='status'>{revealed ? `答えは${card.answer}` : `問題: ${card.word}`}</div>
      <button type='button' className={styles.next} onClick={advance}>次のカード</button>
    </div>
  )
}
