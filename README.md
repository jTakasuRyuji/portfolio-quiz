# portfolio-quiz

シンプルな「クイズアプリ」を題材として、**複数プログラミング言語**および**3大クラウド（AWS / Google Cloud / Azure）**での実装・IaC（Infrastructure as Code）構築を実践・比較するためのモノレポ（ポートフォリオ）です。

> 「Hello World を様々な言語で書いてみる」ように、同一仕様のクイズアプリを各クラウドのマネージドサービスや設計思想に合わせて実装・検証することで、実践的なエンジニアリング能力とマルチクラウド理解を可視化します。

---

## ディレクトリ構成

```text
portfolio-quiz/
├── concept/                  # プロジェクトコンセプト、共通仕様書、JSON Schema、デモ問題集（YAML / XML）
│   ├── SPEC.md               # 共通仕様・セキュリティ要件・REST API 契約
│   ├── ARCHITECTURE.md       # アーキテクチャ図・シーケンス図・3大クラウド比較
│   ├── schema/               # quiz-set.schema.json
│   └── demo-data/            # alphabet-quiz.yaml / cloud-basics.xml
├── aws/                      # AWS実装（Phase 1：基準となる v0.1）
│   ├── app/                  # Node.js 22 Lambda API + 静的 Web UI + ローカル開発サーバー + テスト
│   └── iac/                  # Terraform 構成 + LocalStack Docker Compose + 検証スクリプト
├── gcp/                      # Google Cloud 実装（Phase 2：AWS からの移植）
├── azure/                    # Azure 実装（Phase 2：AWS からの移植）
├── cs/                       # C# 実装（言語学習・比較用）
├── vb/                       # VB.NET 実装（言語学習・比較用）
└── .github/workflows/        # CI/CD パイプライン（テスト / Terraform検証 / LocalStack / OIDCデプロイ）
```

---

## アプリケーション仕様（MVP / v0.1）

1. **クリーンな初期状態とデモデータの自動ロード**
   - デプロイ直後の DynamoDB は **0件（空）** のクリーンな状態で作成されます。
   - 起動時に問題セットが 0 件の場合のみ、リポジトリ内のデモ問題集（`concept/demo-data/alphabet-quiz.yaml`：アルファベットとその意味）を自動ロードします。
   - 初期データを DB に直接シードしないため、実データ運用へ切り替える際のデータ削除処理が不要です。
2. **QR コード経由の動的ロード（YAML / XML）**
   - GitHub 上に配置した YAML / XML 問題集を、QR コード（カメラ読み取り / QR 画像アップロード / ペイロード貼り付け）経由で読み込みます。
   - 対応形式:
     - GitHub Raw URL (`https://raw.githubusercontent.com/...`)
     - GitHub Blob URL (`https://github.com/<owner>/<repo>/blob/...` → 自動で Raw URL に正規化)
     - ディープリンク (`myapp://load?url=...` / `portfolio-quiz://load?url=...`)
   - セキュリティ・品質対策:
     - HTTPS 必須・許可ドメイン限定（`github.com` / `raw.githubusercontent.com` のみ、SSRF 防止）
     - 最大ファイルサイズ 1MB・フェッチタイムアウト 10 秒・Raw URL 直接参照による API レート制限回避
     - Zod による厳格なスキーマ検証 + サニタイズによる XSS・不正データ対策
     - ブラウザ `localStorage` へのローカルキャッシュ（オフライン閲覧・高速表示）
3. **本棚（Bookshelf）管理 & 削除確認**
   - ロードした問題セットを本棚 UI で管理します。
   - 削除時は必ず **Yes / No 確認ダイアログ** を表示し、「Yes」を選択した場合のみ完全削除（Destroy）します。
4. **クイズ実行とスコア計算**
   - 1 問ずつの出題、即時正誤判定と解説表示、連続正解数・最終スコア・正答率・全問振り返りを実装しています。

---

## マルチクラウド比較（Phase 1 → Phase 2）

| 項目 | AWS（Phase 1: v0.1 実装済） | Google Cloud（Phase 2） | Azure（Phase 2） |
| :--- | :--- | :--- | :--- |
| ステータス | **完了 (v0.1)** | 計画中 | 計画中 |
| フロントエンド | Amazon S3 (Static Web Hosting) | Cloud Storage / Firebase Hosting | Azure Static Web Apps |
| API / 実行基盤 | API Gateway + AWS Lambda (Node.js 22) | Cloud Run (Node.js 22) | Azure Functions (Node.js 22) |
| データベース | Amazon DynamoDB (`PAY_PER_REQUEST`) | Cloud Firestore | Azure Cosmos DB |
| IaC | Terraform (`aws/iac/`) | Terraform (`gcp/iac/`) | Terraform / Bicep (`azure/iac/`) |
| ローカル検証 | LocalStack + Node ローカルサーバー | Firebase / Firestore Emulator | Azurite + Functions Core Tools |

---

## ローカル起動・検証手順（AWS Phase 1）

### 1. アプリ単体での即時起動＆テスト（Docker 不要）

```bash
cd aws/app
npm install
npm test          # URL検証・YAML/XMLパース・スキーマ検証・XSS対策・API CRUD テスト
npm run dev       # http://localhost:3000 で UI + API を起動（0件時はデモ問題集を自動ロード）
```

### 2. LocalStack + Terraform による IaC 含むフルローカル検証

```bash
# 1. LocalStack コンテナを起動（DynamoDB / S3 / Lambda / API Gateway / IAM）
cd aws/iac
docker compose up -d

# 2. Lambda パッケージ生成 & Terraform 適用 & スモークテスト実行
./scripts/localstack-up.sh
./scripts/smoke-test.sh
```

> **LocalStack 検証のポイント**:
> - `aws/iac/localstack.tfvars` により、同一の Terraform コードを本番 AWS と LocalStack の双方で検証できます。
> - `aws/app` の API サーバーは `DYNAMODB_ENDPOINT=http://localhost:4566` を指定するだけで LocalStack 上の DynamoDB テーブルへ接続可能です。

---

## 開発ロードマップ

- [x] リポジトリ構成（`concept/`, `aws/`, `gcp/`, `azure/`, `cs/`, `vb/`）と共通仕様・スキーマの策定
- [x] Phase 1（AWS v0.1）バックエンド API・セキュリティ検証・本棚＆クイズ UI 実装
- [x] Phase 1 Terraform IaC・LocalStack 構成・GitHub Actions CI/CD テンプレート構築
- [ ] GitHub パブリックリポジトリ作成・ブランチ保護（`main`）および OIDC 連携の本番設定
- [ ] Phase 2: Google Cloud（Cloud Run + Firestore + Terraform）への移植と比較ドキュメント拡充
- [ ] Phase 2: Azure（Azure Functions + Cosmos DB）および C# / VB 実装の追加
