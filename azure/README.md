# Azure 実装（Phase 2：AWS からの移植予定）

Phase 1（`aws/` v0.1）の仕様・API契約（`concept/SPEC.md`）を基に、Microsoft Azure のサーバーレス構成へ移植する領域です。

## 予定アーキテクチャ対応

| AWS（Phase 1） | Azure（Phase 2） |
| :--- | :--- |
| Amazon S3 (Static Web Hosting) | Azure Static Web Apps / Blob Storage |
| API Gateway + AWS Lambda | Azure Functions (HTTP Trigger, Node.js 22) |
| Amazon DynamoDB | Azure Cosmos DB (NoSQL API) |
| Terraform + LocalStack | Terraform (または Bicep) + Azurite / Functions Core Tools |
| GitHub Actions OIDC (IAM Role) | Microsoft Entra ID Federated Credentials |

## ディレクトリ構成（予定）
```
azure/
├── app/   # Azure Functions & 静的フロントエンド
└── iac/   # Terraform / Bicep & ローカル検証構成
```
