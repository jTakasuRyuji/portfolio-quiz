# 公式シラバス準拠クイズ問題集カタログ（全13セット・650問）

`concept/schema/quiz-set.schema.json` および `aws/app/api/src/parser.mjs`（Zod 厳格スキーマ検証）に完全準拠した、主要クラウド資格（AWS / Azure / Google Cloud）・IPA 国家試験・FP技能検定向けの問題集コレクションです。

> - 今後追加予定の同レベル IT・AI・人気プロダクト＆お遊び資格の一覧は **[Feature List（追加予定テストセット一覧）](./FEATURE_LIST.md)** を参照してください。
> - 各問題集が最新の公式シラバスに適合しているかの監査状況は **[最新シラバス適用検証レポート（SYLLABUS_VERIFICATION.md）](./SYLLABUS_VERIFICATION.md)** で管理しています。

---

## 収録セット一覧

| 資格・試験 | ファイル | Quiz ID | 問題数 | 主な準拠シラバス・公式ガイド |
| :--- | :--- | :--- | :---: | :--- |
| **AZ-900 (Azure Fundamentals)** | [`az-900.yaml`](./az-900.yaml) | `az-900-fundamentals` | 50問 | Microsoft Learn AZ-900 学習ガイド（2026年改定：クラウド概念 14 / Azure アーキテクチャ 19 / 管理とガバナンス 17） |
| **AZ-104 (Azure Administrator Associate)** | [`az-104.yaml`](./az-104.yaml) | `az-104-administrator` | 50問 | Microsoft Learn AZ-104 学習ガイド（2026年準拠：Entra ID・ストレージ・コンピュート・ネットワーク・監視） |
| **AZ-305 (Azure Solutions Architect Expert)** | [`az-305.yaml`](./az-305.yaml) | `az-305-architect` | 50問 | Microsoft Learn AZ-305 学習ガイド（2026年準拠：ガバナンス・データ・事業継続性・インフラ設計） |
| **AWS CLF-C02 (Cloud Practitioner)** | [`aws-clf.yaml`](./aws-clf.yaml) | `aws-clf-c02` | 50問 | AWS Certified Cloud Practitioner (CLF-C02) 試験ガイド（クラウド概念 12 / セキュリティ 15 / テクノロジー 17 / 請求と料金 6） |
| **AWS AIF-C01 (AI Practitioner)** | [`aws-aif-c01.yaml`](./aws-aif-c01.yaml) | `aws-aif-c01` | 50問 | AWS Certified AI Practitioner (AIF-C01) 試験ガイド v1.2（生成AI・Bedrock・RAG・Agentic AI・責任あるAI） |
| **AWS SAA-C03 (Solutions Architect - Associate)** | [`aws-saa-c03.yaml`](./aws-saa-c03.yaml) | `aws-saa-c03` | 50問 | AWS Certified Solutions Architect - Associate (SAA-C03) 試験ガイド v1.1（セキュア・弾力性・高性能・コスト最適化） |
| **GCP エッセンシャル (Digital Leader)** | [`gcp-essentials.yaml`](./gcp-essentials.yaml) | `gcp-cloud-essentials` | 50問 | Google Cloud Digital Leader 2026年8月改定 6ドメイン（DX 9 / データ 9 / AI 9 / インフラ・アプリ 9 / セキュリティ 9 / 運用 5） |
| **GCP ACE (Associate Cloud Engineer)** | [`gcp-ace.yaml`](./gcp-ace.yaml) | `gcp-ace` | 50問 | Google Cloud Associate Cloud Engineer 試験ガイド（2026年準拠：gcloud CLI・GKE・Cloud Run・VPC・IAM・監視） |
| **GCP PCA (Professional Cloud Architect)** | [`gcp-pca.yaml`](./gcp-pca.yaml) | `gcp-pca` | 50問 | Google Cloud Professional Cloud Architect 試験ガイド（2026年準拠：マルチリージョン設計・Spanner・セキュリティ・移行・SRE） |
| **基本情報技術者試験（FE）** | [`fe-basic-info.yaml`](./fe-basic-info.yaml) | `ipa-fe-kihon-joho` | 50問 | IPA 基本情報技術者試験シラバス Ver.9.2（テクノロジ系 32 / マネジメント系 9 / ストラテジ系 9） |
| **ITパスポート試験（IP）** | [`it-passport.yaml`](./it-passport.yaml) | `ipa-it-passport` | 50問 | IPA ITパスポート試験シラバス Ver.6.4（ストラテジ系 18 / マネジメント系 10 / テクノロジ系 22・生成AI対応） |
| **FP3級（ファイナンシャル・プランニング技能検定 学科）** | [`fp-3kyu.yaml`](./fp-3kyu.yaml) | `fp-grade3` | 50問 | 日本FP協会 3級試験範囲・2026年4月1日法令基準日対応（6分野均等・新NISA・2026年改正） |
| **FP2級（ファイナンシャル・プランニング技能検定 学科）** | [`fp-2kyu.yaml`](./fp-2kyu.yaml) | `fp-grade2` | 50問 | 日本FP協会 2級試験範囲・2026年4月1日法令基準日対応（6分野均等・計算・法人税務・2026年改正） |

---

## QR コード読み込み用 URL（GitHub 公開時）

本リポジトリを Public に設定している場合、以下の GitHub Blob / Raw URL またはディープリンクをそのまま QR コード化してアプリから読み込めます（Private リポジトリの場合はローカルまたは Public リポジトリへ配置して利用します）。

- **AZ-900**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/az-900.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faz-900.yaml`
- **AZ-104**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/az-104.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faz-104.yaml`
- **AZ-305**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/az-305.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faz-305.yaml`
- **AWS CLF-C02**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/aws-clf.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faws-clf.yaml`
- **AWS AIF-C01**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/aws-aif-c01.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faws-aif-c01.yaml`
- **AWS SAA-C03**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/aws-saa-c03.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faws-saa-c03.yaml`
- **GCP エッセンシャル**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/gcp-essentials.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fgcp-essentials.yaml`
- **GCP ACE**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/gcp-ace.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fgcp-ace.yaml`
- **GCP PCA**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/gcp-pca.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fgcp-pca.yaml`
- **基本情報技術者（FE）**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/fe-basic-info.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Ffe-basic-info.yaml`
- **ITパスポート（IP）**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/it-passport.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fit-passport.yaml`
- **FP3級（学科）**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/fp-3kyu.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Ffp-3kyu.yaml`
- **FP2級（学科）**:
  - `https://raw.githubusercontent.com/jTakasuRyuji/portfolio-quiz/main/concept/quiz-sets/fp-2kyu.yaml`
  - `myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Ffp-2kyu.yaml`

---

## 品質・自動検証基準

すべての問題集は `aws/app/api/test/quiz-sets.test.mjs` により CI で自動検証されています。

- YAML 構文および Zod スキーマ（文字数上限・必須項目・`answerIndex` 範囲・ID 一意性）
- 各セット 4 択・全問解説付き・重複問題なし
- 正解位置（`0`〜`3`）の偏り防止（均等配分チェック）
- ファイルサイズ上限（1MB 未満）およびサニタイズ安全性（`<` / `>` 不使用）
