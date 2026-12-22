# AWS 実装（Phase 1：v0.1 基準スタック）

AWS のサーバーレス構成（S3 + API Gateway + Lambda + DynamoDB）で `concept/SPEC.md` の全機能を実装した、ポートフォリオの基準リファレンスです。

## 構成

- `app/api/src/` — AWS Lambda（Node.js 22）向け REST API、URL検証・正規化、YAML/XMLパーサー、Zod検証、サニタイザー、DynamoDB / Memory ストア
- `app/web/` — 静的フロントエンド（本棚 UI、QR 読み込みモーダル、Yes/No 削除確認ダイアログ、クイズ出題・スコア計算、`localStorage` キャッシュ）
- `app/server.mjs` — Lambda ハンドラと同一コードをローカル HTTP サーバーとして起動する開発・検証ランナー
- `iac/` — Terraform 定義（AWS 本番 / LocalStack 両対応）と Docker Compose・検証スクリプト

## クイックスタート

```bash
cd aws/app
npm install
npm test
npm run dev
```

LocalStack との接続検証（DynamoDB のみ LocalStack を使う場合）:
```bash
DYNAMODB_ENDPOINT=http://localhost:4566 QUIZ_TABLE_NAME=portfolio-quiz-local-quiz-sets npm run dev
```

Terraform + LocalStack のフル検証:
```bash
cd aws/iac
docker compose up -d
./scripts/localstack-up.sh
./scripts/smoke-test.sh
```
