# Quiz Sets Feature List（追加予定 IT / AI / 人気プロダクト＆お遊び資格テストセット一覧）

`portfolio-quiz` で今後追加していく、**エントリー〜基礎レベル（各 50 問・公式シラバス準拠・3分タイムアタック実試験判定対応）** のテストセット Feature List（バックログ）です。

---

## ステータス概要

- **実装済み**: 11 セット（全セット各 50 問・計 **550 問**・すべて `examProfile` 付き）
  - クラウド 3大プロバイダー（基礎〜アソシエイト／エキスパート・AI）: 9 資格 × 50問
  - IPA 国家試験（基本情報・ITパスポート）: 2 資格 × 50問
- **追加候補（Feature List）**: 25 セット（各 50 問・計 1,250 問追加見込み）

### 実装済み（Implemented）

- [x] **AZ-900**: Microsoft Azure Fundamentals（50問 / 45分・基準45問・合格70%）— [`az-900.yaml`](./az-900.yaml)
- [x] **AZ-104**: Microsoft Azure Administrator Associate（50問 / 100分60問・合格70%）— [`az-104.yaml`](./az-104.yaml)
- [x] **AZ-305**: Microsoft Azure Solutions Architect Expert（50問 / 100分60問・合格70%）— [`az-305.yaml`](./az-305.yaml)
- [x] **AWS CLF-C02**: AWS Certified Cloud Practitioner（50問 / 90分65問・合格70%）— [`aws-clf.yaml`](./aws-clf.yaml)
- [x] **AWS AIF-C01**: AWS Certified AI Practitioner（50問 / 90分65問・合格70%）— [`aws-aif-c01.yaml`](./aws-aif-c01.yaml)
- [x] **AWS SAA-C03**: AWS Certified Solutions Architect - Associate（50問 / 130分65問・合格72%）— [`aws-saa-c03.yaml`](./aws-saa-c03.yaml)
- [x] **GCP エッセンシャル**: Google Cloud Digital Leader 2026-08改定（50問 / 90分60問・合格目安70%）— [`gcp-essentials.yaml`](./gcp-essentials.yaml)
- [x] **GCP ACE**: Google Cloud Associate Cloud Engineer（50問 / 120分50問・合格目安70%）— [`gcp-ace.yaml`](./gcp-ace.yaml)
- [x] **GCP PCA**: Google Cloud Professional Cloud Architect（50問 / 120分50問・合格目安70%）— [`gcp-pca.yaml`](./gcp-pca.yaml)
- [x] **基本情報技術者試験（FE）**: IPA シラバス Ver.9.2 準拠（50問 / 90分60問・合格60%）— [`fe-basic-info.yaml`](./fe-basic-info.yaml)
- [x] **ITパスポート試験（IP）**: IPA シラバス Ver.6.4 準拠（50問 / 120分100問・合格60%）— [`it-passport.yaml`](./it-passport.yaml)

---

## 1. AI・生成AI 基礎＆Claude 認定（優先度：High）

話題性の高い Anthropic **Claude 認定**、3大クラウド公式 AI 基礎資格、NVIDIA / Databricks、国内 AI 資格を網羅します。

| 状態 | 資格・試験名 | 予定ファイル | 実試験目安（時間/問・合格） | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :---: | :--- |
| [ ] | **Anthropic: Claude Certified Associate – Foundations (`CCAO-F`)** | `claude-associate-f.yaml` | 120分/60問・72% | Claude.ai 業務活用・プロンプト設計・Projects/Artifacts・AI安全性・責任ある利用 |
| [ ] | **Anthropic: Claude Certified Developer – Foundations (`CCDV-F`)** | `claude-developer-f.yaml` | 120分/53問・72% | Claude API・Tool Use・コンテキスト管理・Claude Code・評価とエラー設計 |
| [ ] | **Anthropic: Claude Certified Architect – Foundations (`CCA-F`)** | `claude-architect-f.yaml` | 120分/60問・72% | エージェント設計・MCP サーバー連携・マルチエージェント・本番運用アーキテクチャ |
| [x] | **AWS Certified AI Practitioner (`AIF-C01`)** | [`aws-aif-c01.yaml`](./aws-aif-c01.yaml) | 90分/65問・70% | 実装済（50問フルセット） |
| [ ] | **Microsoft Certified: Azure AI Fundamentals (`AI-900` / `AI-901`)** | `az-ai-900.yaml` | 45分/45問・70% | 責任あるAI・機械学習・Computer Vision・NLP・生成AI / Azure AI Foundry |
| [ ] | **Google Cloud Generative AI Leader** | `gcp-genai-leader.yaml` | 90分/50〜60問・70% | 生成AI基礎・Gemini・Vertex AI・グラウンディング/RAG・組織導入と責任あるAI |
| [ ] | **NVIDIA-Certified Associate: Generative AI LLMs (`NCA-GENL`)** | `nvidia-nca-genl.yaml` | 60分/55問・70% | LLMアーキテクチャ・Transformer・ファインチューニング・推論最適化・プロンプト/RAG |
| [ ] | **Databricks Generative AI Fundamentals** | `databricks-genai.yaml` | 90分/45問・70% | 生成AI基礎・RAGパイプライン・ベクトル検索・Lakehouse AI・LLM評価とガバナンス |
| [ ] | **G検定（JDLA Deep Learning for GENERAL）** | `jdla-g-kentei.yaml` | 120分/160問・70%目安 | AIの動向・機械学習・ディープラーニング・Transformer/生成AI・AIと法律/倫理 |
| [ ] | **生成AIパスポート（GUGA）** | `guga-genai-passport.yaml` | 60分/60問・70%目安 | AI/生成AIの仕組み・テキスト/画像生成・著作権/個人情報・プロンプト作成基礎 |
| [ ] | **DS検定（データサイエンティスト検定 リテラシーレベル）** | `ds-kentei-literacy.yaml` | 100分/100問・80%目安 | データサイエンス力・データエンジニアリング力・ビジネス力・AI倫理 |

---

## 2. 人気プロダクト・SaaS・データ基盤のエッセンシャル／初級認定（優先度：High〜Medium）

実務で導入率が高い人気クラウド・SaaS・データ・業務プロダクトの基礎認定をカバーします。

| 状態 | 資格・試験名 | 予定ファイル | 実試験目安（時間/問・合格） | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :---: | :--- |
| [ ] | **GitHub Foundations (`GH-900`) &amp; Copilot 基礎** | `github-foundations.yaml` | 120分/75問・70% | Git基礎・PR/Issues・GitHub Actions・セキュリティ/Dependabot・GitHub Copilot |
| [ ] | **Snowflake SnowPro Associate: Platform** | `snowflake-associate.yaml` | 90分/65問・75% | 3層アーキテクチャ・Virtual Warehouse・データロード・ガバナンス・SQL/Cortex AI |
| [ ] | **Salesforce Certified AI Associate / Associate** | `salesforce-associate.yaml` | 70分/40問・65% | CRM基礎・データモデル・Einstein/Agentforce・倫理的AI・レポート/権限基礎 |
| [ ] | **Microsoft 365 Fundamentals (`MS-900`)** | `ms-900.yaml` | 45分/45問・70% | クラウド生産性・Teams/SharePoint・Copilot for M365・セキュリティ/コンプライアンス・料金 |
| [ ] | **Microsoft Power Platform Fundamentals (`PL-900`)** | `pl-900.yaml` | 45分/45問・70% | Power Apps・Power Automate・Power BI・Copilot Studio・Dataverse 基礎 |
| [ ] | **ServiceNow Certified System Administrator (CSA) 基礎** | `servicenow-csa.yaml` | 90分/60問・70% | Now Platform・ITSM・CMDB・フロー/ワークフロー・アクセス制御基礎 |
| [ ] | **Google アナリティクス認定（GA4 基礎）** | `google-analytics-ga4.yaml` | 75分/50問・80% | イベントベース計測・コンバージョン・探索レポート・アトリビューション・BigQuery連携 |

---

## 3. セキュリティ・IaC・クラウドネイティブ・インフラ基礎（優先度：Medium）

既存 5 セットおよび `portfolio-quiz` 自体の技術スタック（Terraform / Docker / Kubernetes / Linux / セキュリティ）に直結する基礎資格群です。

| 状態 | 資格・試験名 | 予定ファイル | 実試験目安（時間/問・合格） | 主な準拠シラバス・出題軸 |
| :---: | :--- | :--- | :---: | :--- |
| [ ] | **情報セキュリティマネジメント試験（IPA SG）** | `ipa-sg-security.yaml` | 120分/60問・60% | 情報セキュリティ全般・リスクマネジメント・ISMS・法務・組織的/技術的対策 |
| [ ] | **Microsoft Azure Data Fundamentals (`DP-900`)** | `az-dp-900.yaml` | 45分/45問・70% | リレーショナル/非リレーショナルデータ・Azure SQL・Cosmos DB・分析/Fabric |
| [ ] | **Microsoft Security, Compliance &amp; Identity (`SC-900`)** | `az-sc-900.yaml` | 45分/45問・70% | ゼロトラスト・Microsoft Entra・Defender・Microsoft Purview・コンプライアンス |
| [ ] | **HashiCorp Certified: Terraform Associate** | `terraform-associate.yaml` | 60分/57問・70% | IaC概念・HCL構文・Provider・State管理・Module・Workflow・セキュリティ |
| [ ] | **CNCF KCNA (Kubernetes &amp; Cloud Native Associate)** | `cncf-kcna.yaml` | 90分/60問・75% | Kubernetes基礎・コンテナオーケストレーション・クラウドネイティブ・Observability・GitOps |
| [ ] | **LinuC レベル1（Linux 基礎）** | `linuc-level1.yaml` | 90分/60問・65% | Linuxアーキテクチャ・コマンド/権限・プロセス/systemd・ネットワーク・セキュリティ |

---

## 4. お遊び・一般教養枠（Fun &amp; Everyday — 3分タイムアタック向け）

IT・AI 資格の合間の息抜きや、アプリの「どんな問題集でも QR で本棚に載せて 3 分タイムアタックできる」汎用性をアピールするための遊び心ある実用テストセット枠です。

| 状態 | 資格・試験名 | 予定ファイル | 実試験目安（時間/問・合格） | 3分タイムアタックの見どころ・出題軸 |
| :---: | :--- | :--- | :---: | :--- |
| [ ] | **普通自動車第一種運転免許（学科試験・ひっかけ対策）** | `jp-drivers-license.yaml` | 50分/95問・90% | **3分で6問ペース・合格90%** の超シビア判定！標識・優先道路・駐停車禁止・二段階右折・ひっかけ表現対策 |
| [ ] | **日商簿記 3級 基礎（仕訳＆決算スピード演習）** | `boki-3kyu-basics.yaml` | 60分/30問相当・70% | 勘定科目・基本仕訳・試算表・決算整理（ITパスポート・FEの財務会計補強にも相性◎） |
| [x] | **FP 3級（ファイナンシャル・プランニング技能士 学科）** | `fp-3kyu.yaml` | 90分/60問・60% | ライフプラン・社会保険・税金・金融資産運用（NISA/iDeCo）・不動産・相続の生活教養（実装済・FP2級も収録） |

---

## 追加時の品質基準（Definition of Done）

新しい資格セットを追加する際は、以下の共通ルールを満たしたうえで `aws/app/api/test/quiz-sets.test.mjs` の自動検証対象へ登録します。

1. **公式情報・シラバス準拠**: 最新の公式試験ガイド・シラバス・法令（道交法等）に沿って 50 問を構成する。
2. **スキーマ &amp; 実試験プロファイル完備**: `concept/schema/quiz-set.schema.json` に準拠し、`examProfile`（実試験時間・問題数・合格正答率・`memorization` / `standard`）を必ず定義する。
3. **均等・高品質な設問設計**:
   - 厳密に **50 問**（`q1`〜`q50`）、各問 **4 択**（運転免許の正誤系も4択形式または状況判断4択で統一）、全問に根拠のある解説（`explanation`）を付与
   - 正解位置（`answerIndex` `0`〜`3`）を 12〜13 問ずつ均等に配分し、問題文の重複をゼロにする
   - XSS サニタイザーとの衝突を避けるため `<` / `>` を使用せず、ファイルサイズは 1MB 未満とする
4. **カタログ・テスト反映**: `concept/quiz-sets/README.md`・`aws/app/api/src/demo-loader.mjs`・`aws/app/api/test/quiz-sets.test.mjs` を同時更新し、CI をグリーンにする。
