<div align="center">

# portfolio-quiz

**1つのクイズ仕様を、3大クラウド（AWS / Google Cloud / Azure）&times; 複数言語で実践・比較するモノレポ**

[![AWS Phase 1 CI/CD](https://github.com/jTakasuRyuji/portfolio-quiz/actions/workflows/aws-ci.yml/badge.svg)](https://github.com/jTakasuRyuji/portfolio-quiz/actions/workflows/aws-ci.yml)
![Phase 1: AWS v0.1](https://img.shields.io/badge/Phase%201-AWS%20v0.1%20Verified-2A6A4D?style=flat-square)
![IaC: Terraform + LocalStack](https://img.shields.io/badge/IaC-Terraform%20%2B%20LocalStack-2E5D7A?style=flat-square)
![Format: YAML / XML + QR](https://img.shields.io/badge/Quiz%20Format-YAML%20%2F%20XML%20%2B%20QR-B54534?style=flat-square)

<br />

<img src="./concept/assets/hero-concept.jpg" alt="portfolio-quiz コンセプト図：1つのクイズ仕様から QR + YAML/XML を介して AWS・GCP・Azure へ展開" width="100%" />

<p>
  <a href="#このモノレポで何ができるのか一目でわかる4ステップ">何ができるか</a> &bull;
  <a href="#コンセプトデザインと考え方">設計思想</a> &bull;
  <a href="#html5-インタラクティブ解説スライド">HTML5 解説スライド</a> &bull;
  <a href="#3大クラウド--複数言語-比較マトリクス">比較マトリクス</a> &bull;
  <a href="#クイックスタート">クイックスタート</a>
</p>

</div>

---

## このモノレポで何ができるのか？（一目でわかる4ステップ）

「Hello World を様々な言語で書いてみる」ように、**本棚型のクイズアプリ**という1つの共通仕様を起点に、各クラウドのマネージドサービス・IaC・セキュリティ境界・ローカルエミュレータ検証の違いを実コードで比較・実証します。

<img src="./concept/assets/qr-bookshelf-flow.jpg" alt="01 クリーン起動 → 02 QRスキャン → 03 検証＆本棚登録 → 04 クイズ出題＆Yes/No完全削除の4ステップワークフロー" width="100%" />

| ステップ | ユーザー体験 / システム動作 | 実装されている技術ポイント |
| :--- | :--- | :--- |
| **01. クリーン起動** | デプロイ直後の DB は **0件（空）**。起動時に 0 件を検知すると、リポジトリ同梱のデモ問題集を自動ロードしてすぐ遊べます。 | `GET /api/quiz-sets` → 0 件検知 → `GET /api/demo`（DB を汚さないゼロシード設計） |
| **02. QR 動的ロード** | GitHub 上に置いた YAML / XML 問題集を QR コード（カメラ／URL／ディープリンク）で読み込んだ瞬間だけ取得します。 | `github.com/.../blob/...` や `myapp://load?url=...` を `raw.githubusercontent.com` へ自動正規化 |
| **03. 検証 &amp; 本棚登録** | 不正なドメイン・巨大ファイル・壊れたスキーマ・XSS/XXE をすべて遮断し、安全な問題集だけを本棚へ保存・キャッシュします。 | HTTPS 必須・1MB/10秒制限・Zod スキーマ検証・サニタイズ・`localStorage` キャッシュ |
| **04. 出題 &amp; Yes/No 削除** | 1問ずつの出題・即時解説・正答率と振り返りを提供。削除時は必ず **Yes / No 確認ダイアログ** を挟んで完全削除します。 | キーボード操作対応 UI・スコア／連続正解集計・確認付き `DELETE /api/quiz-sets/:id` |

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

### 1. なぜ「クイズアプリ」を題材にするのか？
単なる Hello World では「ルーティングが動いた」ことしか分かりません。一方で大規模アプリは比較対象として重すぎます。クイズアプリは **データ取得・状態管理・スコア計算・外部入力検証・CRUD・IaC・CI/CD** という実務の必須要素を最小サイズに収められるため、クラウド間・言語間の設計差を最もクリアに対比できます。

### 2. 「DB 0件 + 起動時デモ自動ロード」のゼロシード思想
- デプロイ直後のデータベース（DynamoDB 等）は常に **0件（空）** のクリーンな状態にします。
- 初期データを DB 構築時にシードしないため、「デモ確認後にテストデータを一括削除する運用手順」が不要になり、実問題集を 1 件 QR 登録した瞬間から自然に実データ運用へ切り替わります。

### 3. QR コード &times; GitHub Raw のセキュリティ境界設計
外部 URL を扱う機能は SSRF・XSS・XXE・DoS の温床になりやすいため、バックエンド API に多層防御パイプラインを組み込んでいます。

```mermaid
flowchart LR
  QR["QRペイロード<br/>(Raw / Blob / myapp://load)"]
  V1["1. URL検証・正規化<br/>HTTPS &amp; GitHub限定<br/>パストラバーサル拒否"]
  V2["2. 安全なHTTPS Fetch<br/>10秒タイムアウト<br/>上限 1MB / リダイレクト再検証"]
  V3["3. パース &amp; 防御<br/>YAML / XML (DOCTYPE拒否)<br/>XSS・プロトタイプ汚染除去"]
  V4["4. Zodスキーマ検証<br/>選択肢範囲・ID重複チェック"]
  DB["DynamoDB 保存<br/>+ localStorage キャッシュ"]

  QR --> V1 --> V2 --> V3 --> V4 --> DB
```

### 4. ローカルファースト IaC と自動検証（LocalStack）
本番クラウドへいきなりデプロイするリスクや課金を避けるため、**Terraform 定義をそのまま LocalStack 上で再現** し、GitHub Actions 上で「単体テスト → Lambda ビルド → Terraform 検証 → LocalStack 適用 → API Gateway + Node.js 22 Lambda + DynamoDB の E2E スモークテスト」まで毎回自動検証しています。

---

## モノレポ構成

```text
portfolio-quiz/
├── concept/                       # 共通コンセプト・仕様・スキーマ・ビジュアル・スライド
│   ├── SPEC.md                    # 共通仕様書・REST API契約・セキュリティ要件
│   ├── ARCHITECTURE.md            # システム構成図・シーケンス図・クラウド比較詳細
│   ├── assets/                    # コンセプト画像（hero-concept.jpg / qr-bookshelf-flow.jpg）
│   ├── slides/index.html          # HTML5 トランジションアニメーション付き解説スライド
│   ├── schema/quiz-set.schema.json# YAML / XML 共通 JSON Schema
│   ├── demo-data/                 # alphabet-quiz.yaml（自動デモ）/ cloud-basics.xml（XML検証用）
│   └── quiz-sets/                 # 公式シラバス準拠クイズ集（全5資格 × 50問 = 250問）
├── aws/                           # Phase 1（v0.1 基準実装：完了・CI検証済）
│   ├── app/                       # Node.js 22 Lambda API + 静的Web UI + テスト（全セット自動検証）
│   └── iac/                       # Terraform + LocalStack 4.4.0 Compose + スモークテスト
├── gcp/                           # Phase 2（Google Cloud 移植ガイド・予定領域）
├── azure/                         # Phase 2（Azure 移植ガイド・予定領域）
├── cs/                            # Phase 2（C# / .NET 8 言語比較用）
├── vb/                            # Phase 2（VB.NET / .NET 8 言語比較用）
└── .github/workflows/aws-ci.yml   # テスト / Terraform / LocalStack E2E / AWS OIDC CI/CD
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
npm test          # URL検証・YAML/XMLパース・Zod検証・XSS/XXE防御・API CRUD（14テスト）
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

GitHub リポジトリ（Public）に以下の形式で配置し、その URL（または `myapp://load?url=<URL-encoded>`）を QR コード化するだけで本棚へ取り込めます。

<details>
<summary><strong>YAML 形式の最小サンプルを見る</strong></summary>

```yaml
id: my-sample-quiz
title: クラウド基礎クイズ
description: GitHub Raw 経由で読み込むサンプル問題集
category: Cloud
version: "1.0"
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

## 公式シラバス準拠クイズ問題集（全5資格 &times; 50問 = 250問）

[`concept/quiz-sets/`](./concept/quiz-sets/README.md) に、各試験の公式ガイド・シラバスに沿った 50 問セットを収録しています（全 250 問が CI の Zod スキーマ検証をパス）。今後追加予定の AI・セキュリティ・IaC 基礎資格は **[Feature List](./concept/quiz-sets/FEATURE_LIST.md)** で管理しています。

| 資格・試験 | 問題数 | ファイル | 準拠シラバス・出題領域 |
| :--- | :---: | :--- | :--- |
| **AZ-900 (Azure Fundamentals)** | 50問 | [`az-900.yaml`](./concept/quiz-sets/az-900.yaml) | Microsoft Learn 2026年改定（クラウド概念 / Azure構成 / ガバナンス） |
| **AWS CLF-C02 (Cloud Practitioner)** | 50問 | [`aws-clf.yaml`](./concept/quiz-sets/aws-clf.yaml) | AWS CLF-C02 試験ガイド（概念 / セキュリティ / サービス / 料金） |
| **GCP エッセンシャル (Digital Leader)** | 50問 | [`gcp-essentials.yaml`](./concept/quiz-sets/gcp-essentials.yaml) | Google Cloud Digital Leader 6ドメイン &amp; Core Infrastructure |
| **基本情報技術者試験（FE）** | 50問 | [`fe-basic-info.yaml`](./concept/quiz-sets/fe-basic-info.yaml) | IPA シラバス Ver.9.2（テクノロジ / マネジメント / ストラテジ） |
| **ITパスポート試験（IP）** | 50問 | [`it-passport.yaml`](./concept/quiz-sets/it-passport.yaml) | IPA シラバス Ver.6.4（3分野＋生成AI・DX最新領域） |

---

## ドキュメント &amp; ロードマップ

- 共通仕様書: [`concept/SPEC.md`](./concept/SPEC.md)
- アーキテクチャ詳細・シーケンス図: [`concept/ARCHITECTURE.md`](./concept/ARCHITECTURE.md)
- JSON Schema: [`concept/schema/quiz-set.schema.json`](./concept/schema/quiz-set.schema.json)
- 公式シラバス準拠問題集カタログ（250問）: [`concept/quiz-sets/README.md`](./concept/quiz-sets/README.md)
- 最新シラバス適用検証レポート: [`concept/quiz-sets/SYLLABUS_VERIFICATION.md`](./concept/quiz-sets/SYLLABUS_VERIFICATION.md)
- 追加予定 IT / AI 資格テストセット Feature List: [`concept/quiz-sets/FEATURE_LIST.md`](./concept/quiz-sets/FEATURE_LIST.md)
- HTML5 解説スライド: [`concept/slides/index.html`](./concept/slides/index.html)
- AWS Phase 1 実行ガイド: [`aws/README.md`](./aws/README.md)

### ロードマップ
- [x] **Foundation**: モノレポ構成・共通仕様・JSON Schema・コンセプト画像・HTML5 解説スライド
- [x] **Phase 1 (AWS v0.1)**: Lambda API・セキュリティ検証・本棚＆クイズ UI・Terraform・LocalStack CI/CD
- [ ] **Phase 2 (Google Cloud)**: Cloud Run + Firestore + Terraform + Emulator 実装と比較レポート
- [ ] **Phase 2 (Azure)**: Azure Functions + Cosmos DB + Azurite 実装
- [ ] **Phase 2 (Languages)**: C# (`cs/`)・VB.NET (`vb/`) 実装と比較記事
