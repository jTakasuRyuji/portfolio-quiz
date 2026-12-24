<div align="center">

# portfolio-quiz

**1つのクイズ仕様を、3大クラウド（AWS / Google Cloud / Azure）&times; 複数言語で実践・比較し、公式シラバス準拠 11資格・550問の「3分タイムアタック実試験判定」まで備えたモノレポ**

[![AWS Phase 1 CI/CD](https://github.com/jTakasuRyuji/portfolio-quiz/actions/workflows/aws-ci.yml/badge.svg)](https://github.com/jTakasuRyuji/portfolio-quiz/actions/workflows/aws-ci.yml)
![Phase 1: AWS v0.1](https://img.shields.io/badge/Phase%201-AWS%20v0.1%20Verified-2A6A4D?style=flat-square)
![Quiz Sets: 11 Exams / 550 Qs](https://img.shields.io/badge/Quiz%20Sets-11%20Exams%20%2F%20550%20Qs-B54534?style=flat-square)
![Mode: 3-Min Exam Time Attack](https://img.shields.io/badge/Judge-3--Min%20Exam%20Time%20Attack-8D6127?style=flat-square)
![IaC: Terraform + LocalStack](https://img.shields.io/badge/IaC-Terraform%20%2B%20LocalStack-2E5D7A?style=flat-square)

<br />

<img src="./concept/assets/hero-concept.jpg" alt="portfolio-quiz コンセプト図：1つのクイズ仕様から QR + YAML/XML を介して AWS・GCP・Azure へ展開" width="100%" />

<p>
  <a href="#このモノレポで何ができるのか一目でわかる4ステップ">何ができるか</a> &bull;
  <a href="#公式シラバス準拠クイズ問題集全11資格550問">11資格・550問カタログ</a> &bull;
  <a href="#3分タイムアタック実試験ペース正答率ジャッジ">3分タイムアタック</a> &bull;
  <a href="#コンセプトデザインと考え方">設計思想</a> &bull;
  <a href="#html5-インタラクティブ解説スライド">HTML5 解説スライド</a> &bull;
  <a href="#クイックスタート">クイックスタート</a>
</p>

</div>

---

## このモノレポで何ができるのか？（一目でわかる4ステップ）

「Hello World を様々な言語で書いてみる」ように、**本棚型の資格対策クイズアプリ**という1つの共通仕様を起点に、各クラウドのマネージドサービス・IaC・セキュリティ境界・ローカルエミュレータ検証の違いを実コードで比較・実証します。

さらに **AWS / Azure / Google Cloud の基礎〜アソシエイト／プロフェッショナル認定（9資格）＋ IPA 国家試験（2資格）の計 11 資格 &times; 50 問 = 550 問** と、実試験の制限時間・合格正答率を基準に自動ジャッジする **「3分タイムアタック」** を標準搭載しているため、マルチクラウド設計ポートフォリオとしてだけでなく日々の資格演習ツールとしてもそのまま活用できます。

<img src="./concept/assets/qr-bookshelf-flow.jpg" alt="01 クリーン起動 → 02 QRスキャン → 03 検証＆本棚登録 → 04 クイズ出題＆Yes/No完全削除の4ステップワークフロー" width="100%" />

| ステップ | ユーザー体験 / システム動作 | 実装されている技術ポイント |
| :--- | :--- | :--- |
| **01. クリーン起動** | デプロイ直後の DB は **0件（空）**。起動時に 0 件を検知すると、リポジトリ同梱のデモ問題集を自動ロードしてすぐ遊べます。 | `GET /api/quiz-sets` → 0 件検知 → `GET /api/demo`（DB を汚さないゼロシード設計） |
| **02. QR 動的ロード / 同梱追加** | GitHub 上の YAML / XML 問題集を QR コード（カメラ／URL／ディープリンク）で動的取得。さらに同梱の **11資格・各50問セット** も1クリック追加可能です。 | `github.com/.../blob/...` や `myapp://load?url=...` を `raw.githubusercontent.com` へ自動正規化 |
| **03. 検証 &amp; 本棚登録** | 不正ドメイン・巨大ファイル・壊れたスキーマ・XSS/XXE を遮断し、安全な問題集だけを実試験基準バッジ付きで本棚へ保存・キャッシュします。 | HTTPS 必須・1MB/10秒制限・Zod スキーマ検証（`examProfile` 含む）・サニタイズ・`localStorage` キャッシュ |
| **04. 3分タイムアタック / 通常練習 &amp; 削除** | **3分タイムアタック（実試験所要時間＆合格正答率ジャッジ）** または通常練習を実行。削除時は必ず **Yes / No 確認ダイアログ** で完全削除します。 | シャッフル出題・180秒カウントダウン HUD・実試験換算ジャッジ・確認付き `DELETE /api/quiz-sets/:id` |

---

## 公式シラバス準拠クイズ問題集（全11資格・550問）

[`concept/quiz-sets/`](./concept/quiz-sets/README.md) に、クラウド基礎からアーキテクト上位資格・IPA 国家試験まで **全 11 資格 &times; 50 問 = 550 問** を収録しています（全セットが CI の Zod スキーマ検証・正解バランス検査を毎回パス）。

- **問題集カタログ &amp; QR用URL一覧**: [`concept/quiz-sets/README.md`](./concept/quiz-sets/README.md)
- **最新シラバス監査台帳**: [`concept/quiz-sets/SYLLABUS_VERIFICATION.md`](./concept/quiz-sets/SYLLABUS_VERIFICATION.md)
- **追加予定バックログ（Claude 認定・人気プロダクト・お遊び枠）**: [`concept/quiz-sets/FEATURE_LIST.md`](./concept/quiz-sets/FEATURE_LIST.md)

| トラック | 資格・試験 | 収録数 | 実試験基準（合格ライン） | ファイル |
| :--- | :--- | :---: | :---: | :--- |
| **Azure** | **AZ-900** (Azure Fundamentals) | 50問 | 45分/45問（70%） | [`az-900.yaml`](./concept/quiz-sets/az-900.yaml) |
| **Azure** | **AZ-104** (Azure Administrator Associate) | 50問 | 100分/60問（70%） | [`az-104.yaml`](./concept/quiz-sets/az-104.yaml) |
| **Azure** | **AZ-305** (Azure Solutions Architect Expert) | 50問 | 100分/60問（70%） | [`az-305.yaml`](./concept/quiz-sets/az-305.yaml) |
| **AWS** | **AWS CLF-C02** (Cloud Practitioner) | 50問 | 90分/65問（70%） | [`aws-clf.yaml`](./concept/quiz-sets/aws-clf.yaml) |
| **AWS** | **AWS AIF-C01** (AI Practitioner) | 50問 | 90分/65問（70%） | [`aws-aif-c01.yaml`](./concept/quiz-sets/aws-aif-c01.yaml) |
| **AWS** | **AWS SAA-C03** (Solutions Architect - Associate) | 50問 | 130分/65問（72%） | [`aws-saa-c03.yaml`](./concept/quiz-sets/aws-saa-c03.yaml) |
| **GCP** | **GCP エッセンシャル** (Cloud Digital Leader 2026-08改定) | 50問 | 90分/60問（70%） | [`gcp-essentials.yaml`](./concept/quiz-sets/gcp-essentials.yaml) |
| **GCP** | **GCP ACE** (Associate Cloud Engineer) | 50問 | 120分/50問（70%） | [`gcp-ace.yaml`](./concept/quiz-sets/gcp-ace.yaml) |
| **GCP** | **GCP PCA** (Professional Cloud Architect) | 50問 | 120分/50問（70%） | [`gcp-pca.yaml`](./concept/quiz-sets/gcp-pca.yaml) |
| **IPA** | **基本情報技術者試験（FE 科目A）** | 50問 | 90分/60問（60%） | [`fe-basic-info.yaml`](./concept/quiz-sets/fe-basic-info.yaml) |
| **IPA** | **ITパスポート試験（IP）** | 50問 | 120分/100問（60%） | [`it-passport.yaml`](./concept/quiz-sets/it-passport.yaml) |

---

## 3分タイムアタック（実試験ペース＆正答率ジャッジ）

各問題集の `examProfile` に基づき、3分間（180秒）の解答数・正答率から **「本番試験の制限時間内に解き終えられるか」「合格正答率に届いているか」** を自動ジャッジします。

- **ペース判定**: 例として「60分・60問（1問60秒）」の試験では、3分間で **3問** が実試験所要時間のちょうどギリギリライン（`BORDERLINE`）。4問以上なら余裕ペース（`PASS`）、2問以下は時間超過ペース（`OVER`）と判定します。上位アーキテクト試験（130分/65問・120分/50問など）でも 1 問あたり上限秒数を自動換算します。
- **正答率判定**: クラウド基礎 70%・SAA-C03 72%・IPA 国家試験 60% など、実試験の合格基準に合わせてジャッジします。
- **エッセンシャル系（`style: "memorization"`）の設計**: AZ-900 / AWS CLF / GCP エッセンシャルのような覚え問題中心の試験は「迷わず即答して慣れる」ことを重視し、反復学習を促す専用フィードバックを表示します。

---

## HTML5 インタラクティブ解説スライド

コンセプト・設計思想・QR セキュリティ検証シミュレータ・マルチクラウド比較を **HTML5 トランジションアニメーション付きスライド（全7枚）** にまとめています。

- **ファイル**: [`concept/slides/index.html`](./concept/slides/index.html)
- **収録インタラクティブ機能**:
  - キーボード（`←` / `→` / `Space`）・スワイプ・自動再生に対応したスライドトランジション
  - **QR URL 正規化 &amp; SSRF 防御シミュレータ**（Blob URL・ディープリンク・不正ドメインをその場で検証）
  - **3大クラウド &amp; 言語スタック比較スイッチャー**（AWS / Google Cloud / Azure / C# &amp; VB.NET）

```bash
# ローカルでスライドを開く（ブラウザでそのまま閲覧可能）
python3 -m http.server 8080 -d concept
# → http://localhost:8080/slides/
```

---

## コンセプトデザインと考え方

### 1. なぜ「本棚型クイズアプリ」を題材にするのか？
単なる Hello World では「ルーティングが動いた」ことしか分かりません。一方で大規模アプリは比較対象として重すぎます。クイズアプリは **データ取得・状態管理・時間計測＆スコア計算・外部入力検証・CRUD・IaC・CI/CD** という実務の必須要素を最小サイズに収められるため、クラウド間・言語間の設計差を最もクリアに対比できます。

### 2. 「DB 0件 + 起動時デモ自動ロード」のゼロシード思想
- デプロイ直後のデータベース（DynamoDB 等）は常に **0件（空）** のクリーンな状態にします。
- 初期データを DB 構築時にシードしないため、「デモ確認後にテストデータを一括削除する運用手順」が不要になり、実問題集を 1 件追加した瞬間から自然に実データ運用へ切り替わります。

### 3. QR コード &times; GitHub Raw のセキュリティ境界設計
外部 URL を扱う機能は SSRF・XSS・XXE・DoS の温床になりやすいため、バックエンド API に多層防御パイプラインを組み込んでいます。

```mermaid
flowchart LR
  QR["QRペイロード<br/>(Raw / Blob / myapp://load)"]
  V1["1. URL検証・正規化<br/>HTTPS &amp; GitHub限定<br/>パストラバーサル拒否"]
  V2["2. 安全なHTTPS Fetch<br/>10秒タイムアウト<br/>上限 1MB / リダイレクト再検証"]
  V3["3. パース &amp; 防御<br/>YAML / XML (DOCTYPE拒否)<br/>XSS・プロトタイプ汚染除去"]
  V4["4. Zodスキーマ検証<br/>examProfile・選択肢範囲・ID重複"]
  DB["DynamoDB 保存<br/>+ localStorage キャッシュ"]

  QR --> V1 --> V2 --> V3 --> V4 --> DB
```

### 4. ローカルファースト IaC と自動検証（LocalStack）
本番クラウドへいきなりデプロイするリスクや課金を避けるため、**Terraform 定義をそのまま LocalStack 上で再現** し、GitHub Actions 上で「単体テスト（全 11 資格 344 問スキーマ検証含む）→ Lambda ビルド → Terraform 検証 → LocalStack 適用 → API Gateway + Node.js 22 Lambda + DynamoDB の E2E スモークテスト」まで毎回自動検証しています。

---

## モノレポ構成

```text
portfolio-quiz/
├── concept/                           # 共通コンセプト・仕様・スキーマ・ビジュアル・問題集
│   ├── SPEC.md                        # 共通仕様書・REST API契約・3分タイムアタック仕様
│   ├── ARCHITECTURE.md                # システム構成図・シーケンス図・クラウド比較詳細
│   ├── assets/                        # コンセプト画像（hero-concept.jpg / qr-bookshelf-flow.jpg）
│   ├── slides/index.html              # HTML5 トランジションアニメーション付き解説スライド
│   ├── schema/quiz-set.schema.json    # YAML / XML 共通 JSON Schema（examProfile 対応）
│   ├── demo-data/                     # alphabet-quiz.yaml（自動デモ）/ cloud-basics.xml（XML検証用）
│   └── quiz-sets/                     # 公式シラバス準拠クイズ集（全11資格・550問）
│       ├── README.md                  # 問題集カタログ & QR読み込み用URL一覧
│       ├── SYLLABUS_VERIFICATION.md   # 最新シラバス適用検証レポート（監査台帳）
│       └── FEATURE_LIST.md            # 追加予定 IT / AI / 人気プロダクト＆お遊び資格リスト
├── aws/                               # Phase 1（v0.1 基準実装：完了・CI検証済）
│   ├── app/                           # Node.js 22 Lambda API + 静的Web UI + テスト（17テスト）
│   └── iac/                           # Terraform + LocalStack 4.4.0 Compose + スモークテスト
├── gcp/                               # Phase 2（Google Cloud 移植ガイド・予定領域）
├── azure/                             # Phase 2（Azure 移植ガイド・予定領域）
├── cs/                                # Phase 2（C# / .NET 8 言語比較用）
├── vb/                                # Phase 2（VB.NET / .NET 8 言語比較用）
└── .github/workflows/aws-ci.yml       # テスト / Terraform / LocalStack E2E / AWS OIDC CI/CD
```

---

## 3大クラウド &amp; 複数言語 比較マトリクス

| レイヤー / 観点 | AWS（Phase 1: v0.1） | Google Cloud（Phase 2） | Azure（Phase 2） |
| :--- | :--- | :--- | :--- |
| **ステータス** | **実装＆CI検証完了** | 移植予定（[設計ガイド](./gcp/README.md)） | 移植予定（[設計ガイド](./azure/README.md)） |
| **静的フロントエンド** | Amazon S3 Static Website | Cloud Storage / Firebase Hosting | Azure Static Web Apps |
| **API / サーバーレス実行** | API Gateway (REST) + Lambda (Node.js 22) | Cloud Run (Node.js 22) | Azure Functions (Node.js 22) |
| **NoSQL データベース** | Amazon DynamoDB (`PAY_PER_REQUEST`) | Cloud Firestore (Native) | Azure Cosmos DB (NoSQL) |
| **IaC** | Terraform ([`aws/iac/`](./aws/iac/)) | Terraform (`gcp/iac/`) | Terraform / Bicep (`azure/iac/`) |
| **ローカルエミュレータ** | **LocalStack 4.4.0** (Docker Compose) | Firebase / Firestore Emulator | Azurite + Functions Core Tools |
| **CI/CD 認証** | GitHub Actions OIDC (IAM Role) | Workload Identity Federation | Entra ID Federated Credentials |

| 言語トラック | ディレクトリ | 主な比較・学習テーマ |
| :--- | :--- | :--- |
| **Node.js 22 (ESM)** | [`aws/app/`](./aws/app/) | 基準実装。Zod スキーマ検証、`node:test`、Lambda + ローカル開発サーバー兼用 |
| **C# (.NET 8)** | [`cs/`](./cs/README.md) | 静的型システム、`YamlDotNet` / `System.Xml.Linq`、xUnit による同一仕様実装 |
| **VB.NET (.NET 8)** | [`vb/`](./vb/README.md) | XML リテラルを活かした XML 問題集パーサーと C# との記述性比較 |

---

## クイックスタート

### 1. アプリ単体を 1 分で起動＆テスト（Docker 不要）

```bash
cd aws/app
npm install
npm test          # URL検証・YAML/XMLパース・Zod検証・11資格550問チェック・タイムアタック判定（17テスト）
npm run dev       # http://127.0.0.1:3000 で UI + API を起動（0件時はデモ自動ロード）
```

### 2. LocalStack + Terraform による IaC フルローカル検証

```bash
cd aws/iac
docker compose up -d          # LocalStack 4.4.0 起動（/var/run/docker.sock マウント済）
./scripts/localstack-up.sh    # Lambda ZIP生成 → Terraform 適用
./scripts/smoke-test.sh       # API Gateway → Node.js 22 Lambda → DynamoDB の E2E 検証
```

---

## QR 問題集の作り方（YAML / XML）

GitHub リポジトリ（Public）に以下の形式で配置し、その URL（または `myapp://load?url=<URL-encoded>`）を QR コード化するだけで本棚へ取り込めます。任意の `examProfile` を付与すると、3分タイムアタックが自動でその試験の実時間・合格ラインに合わせて判定します。

<details>
<summary><strong>YAML 形式のサンプルを見る（examProfile 付き）</strong></summary>

```yaml
id: my-sample-quiz
title: クラウド基礎クイズ
description: GitHub Raw 経由で読み込むサンプル問題集
category: Cloud
version: "1.0"
examProfile:
  examDurationMinutes: 60
  examQuestionCount: 60
  passingAccuracyPercent: 70
  style: "memorization"
  note: "60分60問・合格70%：3分で3問がギリギリラインです。"
questions:
  - id: q1
    prompt: "IaC は何の略称？"
    choices:
      - "Infrastructure as Code"
      - "Internet as Cloud"
    answerIndex: 0
    explanation: "Terraform などのコードでインフラを宣言的に管理する手法です。"
```

</details>

<details>
<summary><strong>XML 形式の最小サンプルを見る（抜粋）</strong></summary>

完全版は [`concept/demo-data/cloud-basics.xml`](./concept/demo-data/cloud-basics.xml) を参照してください。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<quizSet>
  <id>sample-multicloud-basics</id>
  <title>3大クラウド基礎比較</title>
  <questions>
    <question>
      <id>mc1</id>
      <prompt>AWS DynamoDB に相当する Google Cloud のサービスは？</prompt>
      <choices>
        <choice>Cloud SQL</choice>
        <choice>Cloud Firestore</choice>
      </choices>
      <answerIndex>1</answerIndex>
      <explanation>Cloud Firestore はサーバーレス NoSQL ドキュメント DB です。</explanation>
    </question>
  </questions>
</quizSet>
```

</details>

---

## ドキュメント &amp; ロードマップ

- 共通仕様書: [`concept/SPEC.md`](./concept/SPEC.md)
- アーキテクチャ詳細・シーケンス図: [`concept/ARCHITECTURE.md`](./concept/ARCHITECTURE.md)
- JSON Schema: [`concept/schema/quiz-set.schema.json`](./concept/schema/quiz-set.schema.json)
- 公式シラバス準拠問題集カタログ（11資格・550問）: [`concept/quiz-sets/README.md`](./concept/quiz-sets/README.md)
- 最新シラバス適用検証レポート: [`concept/quiz-sets/SYLLABUS_VERIFICATION.md`](./concept/quiz-sets/SYLLABUS_VERIFICATION.md)
- 追加予定 IT / AI 資格テストセット Feature List: [`concept/quiz-sets/FEATURE_LIST.md`](./concept/quiz-sets/FEATURE_LIST.md)
- HTML5 解説スライド: [`concept/slides/index.html`](./concept/slides/index.html)
- AWS Phase 1 実行ガイド: [`aws/README.md`](./aws/README.md)

### ロードマップ
- [x] **Foundation**: モノレポ構成・共通仕様・JSON Schema・コンセプト画像・HTML5 解説スライド
- [x] **Phase 1 (AWS v0.1)**: Lambda API・セキュリティ検証・本棚＆クイズ UI・Terraform・LocalStack CI/CD
- [x] **Official Quiz Sets &amp; 3-Min Judge**: 11資格・550問（基礎〜アーキテクト）・3分タイムアタック実試験判定・シラバス監査台帳
- [ ] **Phase 1.5 (Production Polish)**: 本番 S3 向け API URL 注入・CloudFront HTTPS 化・DynamoDB 一覧プロジェクション最適化・QR生成＆学習履歴（GitHub Issues で管理）
- [ ] **Phase 2 (Google Cloud / Azure / Languages)**: Cloud Run + Firestore・Azure Functions + Cosmos DB・C# (`cs/`) / VB.NET (`vb/`) 移植
