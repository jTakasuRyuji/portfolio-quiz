# portfolio-quiz 共通仕様書 (v0.1)

本ドキュメントは、AWS / Google Cloud / Azure および各プログラミング言語実装で共通して満たすべきアプリケーション仕様・データ契約・セキュリティ要件を定義します。

---

## 1. コア機能（MVP）

### 1.1. 初期状態とデモデータの自動ロード
- デプロイ直後のデータベース／ストレージは **0件（空）** のクリーンな状態で構築します。
- アプリ起動時にストレージ上の問題セットが **0件** の場合、リポジトリ同梱のデモ用クイズセット（`concept/demo-data/alphabet-quiz.yaml`）を自動的に読み込み、本棚に表示します。
- デモデータはビルド時にDBへシードしないため、ユーザーが実データを1件以上登録した後は自動的に実データ優先となり、不要なデータ初期化処理を必要としません。

### 1.2. QRコード経由での問題セット動的ロード
問題集（YAML または XML 形式）は GitHub リポジトリ上に配置し、ユーザーが QR コードのスキャン（またはペイロード読み取り）を実行したタイミングで初めて取得・保存します。

#### サポートする QR ペイロード形式
1. **GitHub Raw URL**: `https://raw.githubusercontent.com/<owner>/<repo>/<ref>/<path>.(yaml|yml|xml)`
2. **GitHub Blob URL**: `https://github.com/<owner>/<repo>/blob/<ref>/<path>.(yaml|yml|xml)`（自動で Raw URL へ正規化）
3. **ディープリンク**: `myapp://load?url=<URL-encoded GitHub URL>` または `portfolio-quiz://load?url=<URL-encoded GitHub URL>`

#### 検証・セキュリティパイプライン
| ステップ | 制御内容 |
| :--- | :--- |
| 1. URL 検証 | `https:` プロトコル必須。ホスト名は `github.com` / `raw.githubusercontent.com` のみ許可（IP直打ち・任意ドメイン・SSRF を遮断） |
| 2. URL 正規化 | `github.com/.../blob/...` を `raw.githubusercontent.com/...` に自動変換し、GitHub API レート制限を回避 |
| 3. 拡張子チェック | `.yaml`, `.yml`, `.xml` のみ許可 |
| 4. 非同期フェッチ | タイムアウト（既定 10 秒）、最大サイズ上限（1 MB）、リダイレクト先ホスト再検証 |
| 5. パース | YAML / XML パーサーで構造化データへ変換（エンティティ展開攻撃・プロトタイプ汚染を防止） |
| 6. スキーマ検証 | `concept/schema/quiz-set.schema.json` に準拠する厳格なスキーマ検証（Zod） |
| 7. サニタイズ | 制御文字・危険な HTML タグを除去し、フロントエンド描画時もテキストノードとして安全にレンダリング（XSS 防止） |
| 8. 永続化 & キャッシュ | バックエンド DB に保存し、クライアント側 `localStorage` にもキャッシュ（オフライン閲覧・高速起動） |

### 1.3. 本棚（Bookshelf）管理と削除確認
- ロード済み問題セットは、タイトル・カテゴリ・問題数・形式・ソース情報を備えた「本棚」UI で一覧管理します。
- 削除操作時は必ず **確認ダイアログ（Yes / No）** を表示し、ユーザーが **Yes** を選択した場合のみストレージおよびローカルキャッシュから完全削除（Destroy）します。

### 1.4. クイズ実行・3分タイムアタック実試験判定・スコア計算
- 問題セットを選択すると **「3分タイムアタック（180秒カウントダウン・シャッフル出題）」** または **「通常練習」** を選択できます。
- 回答選択後に即座に正誤フィードバックと解説を表示し、終了画面で全問振り返りと再挑戦を提供します。
- **3分タイムアタック実試験ジャッジ（`examProfile`）**:
  - 問題セットに定義された実試験時間・出題数・合格正答率（未指定時は標準 `60分 / 60問 / 70%`）を基準に、**実試験換算の所要時間**と**合格正答率**の両面でジャッジします（例：60分60問なら 3分で3問がギリギリライン）。
  - クラウド基礎・エッセンシャル系（`style: "memorization"`）は覚え問題が中心のため、反復して反射的に解く「慣れ」を促すフィードバックを表示します。

---

## 2. 共通データスキーマ（要約）

詳細は [`concept/schema/quiz-set.schema.json`](./schema/quiz-set.schema.json) を参照してください。

```yaml
id: alphabet-meaning-v1        # 英数字・ハイフン・アンダースコア（3〜64文字）
title: アルファベットとその意味  # 1〜120文字
description: ...               # 任意（最大500文字）
category: Language             # 任意（最大40文字）
author: portfolio-quiz         # 任意（最大60文字）
version: "1.0"                 # 任意
examProfile:                   # 任意（未指定時は 60分/60問/70%/standard）
  examDurationMinutes: 60      # 実試験時間（分）
  examQuestionCount: 60        # 実試験出題数
  passingAccuracyPercent: 70   # 実試験合格正答率（%）
  style: "memorization"        # "memorization" | "standard"
  note: "..."                  # 任意（最大240文字）
questions:                     # 1〜100問
  - id: q1
    prompt: "問題文"
    choices:                   # 2〜6択
      - "選択肢A"
      - "選択肢B"
    answerIndex: 0             # 0 <= answerIndex < choices.length
    explanation: "解説文"       # 任意
```

XML 形式では `<quizSet>` をルート要素とし、同一フィールド構造を `<questions><question>...` で表現します（`concept/demo-data/cloud-basics.xml` 参照）。

---

## 3. 共通 REST API 契約（v0.1）

| Method | Path | 説明 |
| :--- | :--- | :--- |
| `GET` | `/api/health` | ヘルスチェック（稼働環境・ストレージ種別を返却） |
| `GET` | `/api/quiz-sets` | 保存済み問題セット一覧を返却（DB 0 件時は `items: []`, `isEmpty: true`） |
| `GET` | `/api/quiz-sets/:id` | 指定 ID の問題セット詳細（問題一覧含む）を返却 |
| `GET` | `/api/demo` | 同梱デモ問題セット（パース・検証済み）を返却 |
| `GET` | `/api/samples` | 同梱の公式シラバス問題集および検証サンプルの一覧を返却 |
| `POST` | `/api/quiz-sets/import` | `{ "qrPayload": "..." }` を受け取り、検証・取得・保存して結果を返却 |
| `POST` | `/api/quiz-sets/import-sample` | `{ "sampleKey": "..." }` で同梱サンプル／公式セットを本棚へ登録 |
| `DELETE` | `/api/quiz-sets/:id` | 指定 ID の問題セットを完全削除 |
