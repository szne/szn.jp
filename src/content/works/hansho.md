---
title: "半鐘"
description: '放置できないToDoリマインダー'
image: 'hansho/header.png'
date: '2026-12-10'
tags: '#app #ios'
---

放っておくほど通知が強くなる、iPhoneのToDoリマインダーです。

### 使用したもの

- Swift / SwiftUI / SwiftData
- AlarmKit・ActivityKit・WidgetKit

# このアプリについて

ふつうのリマインダーは1回鳴ったら終わりですが、半鐘（はんしょう）は完了にするまで段階を上げて知らせ続けます。

- L0：時間になったら、ふつうの通知
- L1：15分放置で、集中モード中でも届く通知を15分おきに
- L2：大事なものは1時間で10分おきに
- L3：最重要は締切前にアラーム

アカウント登録は不要で、タスクも位置情報も端末の外には送りません。

[App Store](https://apps.apple.com/jp/app/id6845651411)

[公式サイト・サポート（hansho.szn.jp）](https://hansho.szn.jp/)

## 主な機能

- 締切30分前からロック画面とDynamic Islandでカウントダウン
- 「明日9時 卒論の序論を書く !」のように、タイトルから日時・くり返し・場所・重要度を読み取って登録
- 日時・曜日・場所（着いた時・いるあいだ・出た時）・起床・就寝を組み合わせた条件
- 明日以降に延ばすときは理由を10文字以上（逃げにくい延期）

# Gallery

![ロック画面のカウントダウン（Live Activity）](hansho/01-liveactivity.jpg)

![放っておくほど強く鳴るエスカレーション](hansho/02-escalation.jpg)

![タイトルを書くだけで条件が入るクイック追加](hansho/03-quickadd.jpg)
