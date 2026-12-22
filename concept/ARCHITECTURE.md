# アーキテクチャ設計 & マルチクラウド比較

## 1. Phase 1（AWS v0.1）システム構成図

```mermaid
flowchart LR
  User["ユーザー (Browser / Mobile)"]
  S3["Amazon S3 (Static Web Hosting)"]
  APIGW["Amazon API Gateway (REST API)"]
  Lambda["AWS Lambda (Node.js 22 API)"]
  DDB["Amazon DynamoDB (portfolio-quiz-sets)"]
  GitHub["GitHub Raw (YAML / XML 問題集)"]

  User -->|"静的UI取得"| S3
  User -->|"REST API (HTTPS)"| APIGW
  APIGW --> Lambda
  Lambda -->|"CRUD (0件クリーン開始)"| DDB
  Lambda -->|"URL検証・正規化後 HTTPS Fetch"| GitHub
  User -.->|"ローカルキャッシュ (localStorage)"| User
```

## 2. QRコード読み込みシーケンス

```mermaid
sequenceDiagram
  actor User as ユーザー
  participant UI as Web UI (本棚)
  participant API as Lambda API
  participant GH as GitHub Raw
  participant DB as DynamoDB

  User->>UI: QRスキャン / ペイロード入力
  UI->>UI: プレビュー確認 & 読み込み宣言
  UI->>API: POST /api/quiz-sets/import { qrPayload }
  API->>API: ディープリンク展開・ホスト検証・Raw URL正規化
  API->>GH: HTTPS GET (timeout 10s, max 1MB)
  GH-->>API: YAML または XML
  API->>API: パース + Zodスキーマ検証 + サニタイズ
  API->>DB: PutItem (portfolio-quiz-sets)
  DB-->>API: OK
  API-->>UI: 201 Created (保存済みQuizSet)
  UI->>UI: localStorageキャッシュ更新 & 本棚へ追加
```

## 3. 3大クラウド サービス対応表（Phase 1 → Phase 2 移植方針）

| レイヤー | AWS（Phase 1: v0.1） | Google Cloud（Phase 2） | Azure（Phase 2） |
| :--- | :--- | :--- | :--- |
| 静的フロントエンド配信 | Amazon S3 (+ CloudFront) | Cloud Storage (+ Cloud CDN) / Firebase Hosting | Azure Static Web Apps / Blob Storage |
| API ゲートウェイ | Amazon API Gateway (REST) | Cloud Run HTTPS / API Gateway | Azure Functions HTTP / API Management |
| バックエンド実行基盤 | AWS Lambda (Node.js 22) | Cloud Run (Node.js 22) | Azure Functions (Node.js 22) |
| NoSQL データベース | Amazon DynamoDB | Cloud Firestore | Azure Cosmos DB |
| IaC ツール | Terraform | Terraform | Terraform / Bicep |
| ローカルエミュレータ | LocalStack | Firebase / Firestore Emulator | Azurite + Azure Functions Core Tools |
| CI/CD 認証 | GitHub Actions OIDC (IAM Role) | Workload Identity Federation | Federated Credentials (OIDC) |
