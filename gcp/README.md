# Google Cloud 実装（Phase 2：AWS からの移植予定）

Phase 1（`aws/` v0.1）の仕様・API契約（`concept/SPEC.md`）をそのまま維持しつつ、Google Cloud のマネージドサービスへ移植する領域です。

## 予定アーキテクチャ対応

| AWS（Phase 1） | Google Cloud（Phase 2） |
| :--- | :--- |
| Amazon S3 (Static Web Hosting) | Cloud Storage / Firebase Hosting |
| API Gateway + AWS Lambda | Cloud Run (Node.js 22) |
| Amazon DynamoDB | Cloud Firestore (Native Mode) |
| Terraform + LocalStack | Terraform + Firebase / Firestore Emulator |
| GitHub Actions OIDC (IAM Role) | Workload Identity Federation |

## ディレクトリ構成（予定）
```
gcp/
├── app/   # Cloud Run 用 HTTP サーバー・共通コア移植
└── iac/   # Terraform 構成・エミュレータ検証スクリプト
```
