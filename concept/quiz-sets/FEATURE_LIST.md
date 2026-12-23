# Quiz Sets Feature List（追加予定 IT / AI 資格テストセット一覧）

`portfolio-quiz` で今後追加していく、**エントリー〜基礎レベル（各 50 問・公式シラバス準拠）** の IT・AI 資格クイズセットの Feature List（バックログ）です。

---

## ステータス概要

- **実装済み**: 5 セット（計 250 問）
- **追加候補（Feature List）**: 14 セット（すべて各 50 問・計 700 問追加見込み）

### 実装済み（Implemented）

- [x] **AZ-900**: Microsoft Azure Fundamentals（50問）— [`az-900.yaml`](./az-900.yaml)
- [x] **AWS CLF-C02**: AWS Certified Cloud Practitioner（50問）— [`aws-clf.yaml`](./aws-clf.yaml)
- [x] **GCP エッセンシャル**: Google Cloud Digital Leader / Core Infrastructure（50問）— [`gcp-essentials.yaml`](./gcp-essentials.yaml)
- [x] **基本情報技術者試験（FE）**: IPA シラバス Ver.9.2 準拠（50問）— [`fe-basic-info.yaml`](./fe-basic-info.yaml)
- [x] **ITパスポート試験（IP）**: IPA シラバス Ver.6.4 準拠（50問）— [`it-passport.yaml`](./it-passport.yaml)

---

## 1. AI・生成AI 基礎資格（優先度：High）

3大クラウドの公式 AI 基礎資格と、日本国内で評価の高い AI・データサイエンス系リテラシー資格を優先的に整備します。

| 状態 | 資格・試験名 | 予定ファイル | 予定 Quiz ID | 問題数 | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| [ ] | **AWS Certified AI Practitioner (AIF-C01)** | `aws-aif.yaml` | `aws-aif-c01` | 50問 | AWS AIF-C01 公式ガイド（AI/ML基礎・生成AI・基盤モデル活用・責任あるAI・Bedrock/SageMaker・ガバナンス） |
| [ ] | **Microsoft Certified: Azure AI Fundamentals (AI-900)** | `az-ai-900.yaml` | `az-ai-900-fundamentals` | 50問 | Microsoft Learn AI-900 学習ガイド（責任あるAI・機械学習・Computer Vision・NLP・生成AI / Azure AI Foundry） |
| [ ] | **Google Cloud Generative AI Leader** | `gcp-genai-leader.yaml` | `gcp-genai-leader` | 50問 | Google Cloud 公式ガイド（生成AI基礎・Gemini・Vertex AI・グラウンディング/RAG・組織導入と責任あるAI） |
| [ ] | **G検定（JDLA Deep Learning for GENERAL）** | `jdla-g-kentei.yaml` | `jdla-g-kentei` | 50問 | JDLA 公式シラバス（AIの動向・機械学習・ディープラーニング・Transformer/生成AI・AIと法律/倫理/社会実装） |
| [ ] | **生成AIパスポート（GUGA）** | `guga-genai-passport.yaml` | `guga-genai-passport` | 50問 | GUGA 公式シラバス（AI/生成AIの仕組み・テキスト/画像生成・情報リテラシー・著作権/個人情報・プロンプト作成） |
| [ ] | **DS検定（データサイエンティスト検定 リテラシーレベル）** | `ds-kentei-literacy.yaml` | `ds-kentei-literacy` | 50問 | データサイエンティスト協会スキルチェックリスト（データサイエンス力・データエンジニアリング力・ビジネス力・AI倫理） |

---

## 2. セキュリティ・データ・クラウド隣接基礎資格（優先度：Medium）

既存 5 セットと関連が深く、クラウド＋国家資格の理解を補強する同レベル帯の資格群です。

| 状態 | 資格・試験名 | 予定ファイル | 予定 Quiz ID | 問題数 | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| [ ] | **情報セキュリティマネジメント試験（SG）** | `ipa-sg-security.yaml` | `ipa-sg-security` | 50問 | IPA SG 公式シラバス（情報セキュリティ全般・リスクマネジメント・ISMS・法務・組織的/技術的対策） |
| [ ] | **Microsoft Certified: Azure Data Fundamentals (DP-900)** | `az-dp-900.yaml` | `az-dp-900-fundamentals` | 50問 | Microsoft Learn DP-900（データ概念・リレーショナル/非リレーショナルデータ・Azure SQL・Cosmos DB・分析/Fabric） |
| [ ] | **Microsoft Certified: Security, Compliance, and Identity Fundamentals (SC-900)** | `az-sc-900.yaml` | `az-sc-900-fundamentals` | 50問 | Microsoft Learn SC-900（ゼロトラスト・Microsoft Entra・Defender・Microsoft Purview・コンプライアンス） |
| [ ] | **OCI AI Foundations Associate (1Z0-1122)** | `oci-ai-foundations.yaml` | `oci-ai-foundations` | 50問 | Oracle 公式ガイド（AI/ML/DL・LLM・OCI Generative AI・OCI Data Science・マルチクラウド比較視野） |

---

## 3. 開発基盤・IaC・クラウドネイティブ基礎資格（優先度：Medium〜Low）

`portfolio-quiz` 自体の技術スタック（GitHub Actions・Terraform・コンテナ・Linux）と直接リンクする基礎資格群です。

| 状態 | 資格・試験名 | 予定ファイル | 予定 Quiz ID | 問題数 | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :--- | :---: | :--- |
| [ ] | **GitHub Foundations** | `github-foundations.yaml` | `github-foundations` | 50問 | GitHub 公式学習ガイド（Git基礎・PR/Issues・GitHub Actions・セキュリティ/Dependabot・オープンソース管理） |
| [ ] | **HashiCorp Certified: Terraform Associate** | `terraform-associate.yaml` | `hashicorp-terraform-assoc` | 50問 | HashiCorp 公式ガイド（IaC概念・HCL構文・Provider・State管理・Module・Workflow・セキュリティ） |
| [ ] | **CNCF KCNA (Kubernetes and Cloud Native Associate)** | `cncf-kcna.yaml` | `cncf-kcna` | 50問 | CNCF 公式カリキュラム（Kubernetes基礎・コンテナオーケストレーション・クラウドネイティブアーキテクチャ・Observability・GitOps） |
| [ ] | **LinuC レベル1（Linux 基礎）** | `linuc-level1.yaml` | `linuc-level1-basics` | 50問 | LPI-Japan LinuC-1 出題範囲（Linuxアーキテクチャ・コマンド/権限・プロセス/systemd・ネットワーク・セキュリティ基礎） |

---

## 追加時の品質基準（Definition of Done）

新しい資格セットを追加する際は、以下の共通ルールを満たしたうえで `aws/app/api/test/quiz-sets.test.mjs` の自動検証対象へ登録します。

1. **公式情報・シラバス準拠**: 最新の公式試験ガイド・シラバス（出題ウェイト）に沿って 50 問を構成する。
2. **スキーマ完全準拠**: `concept/schema/quiz-set.schema.json` および `aws/app/api/src/parser.mjs`（Zod 厳格スキーマ）を通過すること。
3. **均等・高品質な設問設計**:
   - 厳密に **50 問**（`q1`〜`q50`）、各問 **4 択**、全問に根拠のある解説（`explanation`）を付与
   - 正解位置（`answerIndex` `0`〜`3`）を 12〜13 問ずつ均等に配分し、問題文の重複をゼロにする
   - XSS サニタイザーとの衝突を避けるため `<` / `>` を使用せず、ファイルサイズは 1MB 未満とする
4. **カタログ・テスト反映**: `concept/quiz-sets/README.md` と `aws/app/api/test/quiz-sets.test.mjs` を同時更新し、CI をグリーンにする。
