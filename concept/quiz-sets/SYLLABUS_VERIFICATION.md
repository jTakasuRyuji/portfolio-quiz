# 最新シラバス適用検証レポート（Syllabus Verification Matrix）

本ドキュメントは、`concept/quiz-sets/` に収録された各問題集が**最新の公式試験ガイド・シラバス**に適合しているかを定期監査・可視化するための検証用チェックリスト兼監査ログです。

- **最終監査日**: `2026-12-24`
- **監査対象**: 実装済み 11 セット（全セット 50 問・計 **550 問**）
- **自動スキーマ検証**: `aws/app/api/test/quiz-sets.test.mjs`（CI 毎回実行）

---

## 1. 全体サマリー（2026-12-24 時点）

| 資格・試験 | 問題集ファイル | 収録数 | 公式最新シラバス / 改定日 | 判定 | 公式参照先 |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **AZ-900** | [`az-900.yaml`](./az-900.yaml) | 50問 | Microsoft Learn 学習ガイド（**2026-07-20** 改定） | **✅ 最新適合** | [Microsoft Learn AZ-900](https://learn.microsoft.com/ja-jp/credentials/certifications/resources/study-guides/az-900) |
| **AZ-104** | [`az-104.yaml`](./az-104.yaml) | 50問 | Microsoft Learn AZ-104（2026年準拠） | **✅ 50問収録済（ドメイン詳細監査予定）** | [Microsoft Learn AZ-104](https://learn.microsoft.com/ja-jp/credentials/certifications/resources/study-guides/az-104) |
| **AZ-305** | [`az-305.yaml`](./az-305.yaml) | 50問 | Microsoft Learn AZ-305（2026年準拠） | **✅ 50問収録済（ドメイン詳細監査予定）** | [Microsoft Learn AZ-305](https://learn.microsoft.com/ja-jp/credentials/certifications/resources/study-guides/az-305) |
| **AWS CLF-C02** | [`aws-clf.yaml`](./aws-clf.yaml) | 50問 | AWS CLF-C02 試験ガイド（現行最新） | **✅ 最新適合** | [AWS CLF-C02 Exam Guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) |
| **AWS AIF-C01** | [`aws-aif-c01.yaml`](./aws-aif-c01.yaml) | 50問 | AWS AIF-C01 試験ガイド v1.2 | **✅ 50問収録済（ドメイン詳細監査予定）** | [AWS AIF-C01 Exam Guide](https://aws.amazon.com/certification/certified-ai-practitioner/) |
| **AWS SAA-C03** | [`aws-saa-c03.yaml`](./aws-saa-c03.yaml) | 50問 | AWS SAA-C03 試験ガイド v1.1 | **✅ 50問収録済（ドメイン詳細監査予定）** | [AWS SAA-C03 Exam Guide](https://aws.amazon.com/certification/certified-solutions-architect-associate/) |
| **GCP エッセンシャル** | [`gcp-essentials.yaml`](./gcp-essentials.yaml) | 50問 | Cloud Digital Leader（**2026-08-12** 改定・v1.1） | **✅ 最新適合** | [Google Cloud Digital Leader Guide](https://cloud.google.com/learn/certification/guides/cloud-digital-leader) |
| **GCP ACE** | [`gcp-ace.yaml`](./gcp-ace.yaml) | 50問 | Associate Cloud Engineer（2026年準拠） | **✅ 50問収録済（ドメイン詳細監査予定）** | [GCP ACE Guide](https://cloud.google.com/learn/certification/guides/cloud-engineer) |
| **GCP PCA** | [`gcp-pca.yaml`](./gcp-pca.yaml) | 50問 | Professional Cloud Architect（2026年準拠） | **✅ 50問収録済（ドメイン詳細監査予定）** | [GCP PCA Guide](https://cloud.google.com/learn/certification/guides/cloud-architect) |
| **基本情報（FE）** | [`fe-basic-info.yaml`](./fe-basic-info.yaml) | 50問 | IPA シラバス **Ver.9.2**（2026年度現行） | **✅ 現行適合**（2027年4月新制度予定） | [IPA 試験要綱・シラバス](https://www.ipa.go.jp/shiken/syllabus/gaiyou.html) |
| **ITパスポート（IP）** | [`it-passport.yaml`](./it-passport.yaml) | 50問 | IPA シラバス **Ver.6.4**（2026年度現行） | **✅ 現行適合**（2027年4月新制度予定） | [IPA 試験要綱・シラバス](https://www.ipa.go.jp/shiken/syllabus/gaiyou.html) |

---

## 2. 資格別・詳細検証チェックシート

### 2.1. AZ-900: Microsoft Azure Fundamentals（[`az-900.yaml`](./az-900.yaml)）

- **判定**: **✅ 最新適合（2026年7月20日改定に準拠）**
- **実試験プロファイル**: `45分 / 基準45問（公式40〜60問） / 合格700点（70%）`

| 公式ドメイン（2026-07-20 版） | 公式ウェイト | 収録問題（50問中） | 収録比率 | 整合 |
| :--- | :---: | :---: | :---: | :---: |
| 1. クラウドの概念を説明する | 25〜30% | `q1`〜`q14`（14問） | 28% | ✅ |
| 2. Azure のアーキテクチャとサービスを説明する | 35〜40% | `q15`〜`q33`（19問） | 38% | ✅ |
| 3. Azure の管理とガバナンスを説明する | 30〜35% | `q34`〜`q50`（17問） | 34% | ✅ |

- **2026年改定チェック項目**:
  - [x] 旧名称「Azure AD」ではなく **Microsoft Entra ID** を正式採用（解説に旧称併記のみ）
  - [x] **Microsoft Cost Management** / **Microsoft Purview** / **Microsoft Defender for Cloud** の最新名称を使用
  - [x] Blob アクセス層（Hot / Cool / **Cold** / Archive）、Bicep、Azure Arc、Zero Trust を網羅
  - [x] `examProfile` が 45分・合格70%・`memorization` に設定済み

---

### 2.2. AWS CLF-C02: Cloud Practitioner（[`aws-clf.yaml`](./aws-clf.yaml)）

- **判定**: **✅ 最新適合（CLF-C02 現行最新・配分完全一致）**
- **実試験プロファイル**: `90分 / 65問 / 合格700点（70%）`

| 公式ドメイン（CLF-C02） | 公式ウェイト | 収録問題（50問中） | 収録比率 | 整合 |
| :--- | :---: | :---: | :---: | :---: |
| 1. クラウドのコンセプト | 24% | `q1`〜`q12`（12問） | 24% | ✅ 完全一致 |
| 2. セキュリティとコンプライアンス | 30% | `q13`〜`q27`（15問） | 30% | ✅ 完全一致 |
| 3. クラウドテクノロジーとサービス | 34% | `q28`〜`q44`（17問） | 34% | ✅ 完全一致 |
| 4. 請求、料金、およびサポート | 12% | `q45`〜`q50`（6問） | 12% | ✅ 完全一致 |

- **CLF-C02 チェック項目**:
  - [x] AWS Well-Architected Framework **6本柱**（持続可能性を含む）と AWS CAF 6観点を収録
  - [x] 移行戦略 **7 Rs**、IAM Identity Center、Amazon Bedrock、GuardDuty / Macie / Inspector / Security Hub を収録
  - [x] Savings Plans・Organizations 一括請求・Pricing Calculator・Cost Explorer・Budgets を収録
  - [ ] 今後の監視点: 次期版（仮称 CLF-C03）の公式アナウンス有無を四半期ごとに確認

---

### 2.3. GCP エッセンシャル: Cloud Digital Leader（[`gcp-essentials.yaml`](./gcp-essentials.yaml)）

- **判定**: **✅ 最新適合（2026年8月12日改定版に完全準拠・v1.1）**
- **実試験プロファイル**: `90分 / 基準60問（公式50〜60問） / 合否判定（目安70%）`

| 公式ドメイン（2026-08-12 改定版） | 公式ウェイト | 収録問題（50問中） | 収録比率 | 整合 |
| :--- | :---: | :---: | :---: | :---: |
| 1. Digital Transformation with Google Cloud | ~18%（9問） | `q1`〜`q9`（9問） | 18% | ✅ 完全一致 |
| 2. Exploring Data Transformation | ~18%（9問） | `q10`〜`q18`（9問） | 18% | ✅ 完全一致 |
| 3. Innovating with Google Cloud AI | ~18%（9問） | `q19`〜`q27`（9問） | 18% | ✅ 完全一致 |
| 4. Modernize Infrastructure and Applications | ~18%（9問） | `q28`〜`q36`（9問） | 18% | ✅ 完全一致 |
| 5. Trust and Security with Google Cloud | ~18%（9問） | `q37`〜`q45`（9問） | 18% | ✅ 完全一致 |
| 6. Scaling with Google Cloud Operations | ~10%（5問） | `q46`〜`q50`（5問） | 10% | ✅ 完全一致 |

- **2026年8月改定チェック項目**:
  - [x] コアサービス（Cloud Storage Autoclass / BigQuery / Spanner / **AlloyDB Omni** / Firestore / Cloud Run / GKE / IAM / Cloud Armor / SRE）を網羅
  - [x] **Agentic AI** と **Gemini Enterprise Agent Platform**（Agent Development Kit / Agent Registry / Agent Gateway）を収録（`q26`）
  - [x] **AI Hypercomputer** / **Dynamic Workload Scheduler** を収録（`q27`）
  - [x] **LLM 固有の脅威（プロンプトインジェクション・ジェイルブレイク）** と防御（**Model Armor** / Security Command Center AI Protection / Gemini in Security Operations）を収録（`q42`, `q45`）
  - [x] 新配分（各 9問 × 5 + 5問 = 50問）へリバランス完了

---

### 2.4. 基本情報技術者試験（FE）（[`fe-basic-info.yaml`](./fe-basic-info.yaml)）

- **判定**: **✅ 2026年度現行シラバス（Ver.9.2 / Ver.1.9.2）に適合**
- **実試験プロファイル**: `科目A 90分 / 60問 / 合格600点（60%）`

| 分野 | 現行収録（50問中） | 収録比率 | 主な検証済み項目 |
| :--- | :---: | :---: | :--- |
| テクノロジ系（基礎・HW/OS・DB/NW/SEC・開発） | `q1`〜`q32`（32問） | 64% | 2の補数・計算量・仮想記憶・RAID・正規化・SQL・サブネット・PKI・SQLi/XSS/CSRF・ゼロトラスト・テスト技法 |
| マネジメント系 | `q33`〜`q41`（9問） | 18% | WBS・PERT/クリティカルパス・EVM・FP法・ITIL・SLA・BCP（RPO/RTO）・システム監査 |
| ストラテジ系 | `q42`〜`q50`（9問） | 18% | 損益分岐点・財務三表・SWOT/PPM・請負/準委任/派遣・知財・個人情報保護法・DX/生成AIガバナンス |

- **今後の制度改定ウォッチ項目**:
  - [x] 2026年度現行シラバス（Ver.9.2）および生成AI・ゼロトラスト等の中核用語を網羅
  - [ ] **2026年12月22日公布の新試験制度（2027年4月施行予定）**: 新シラバス（Ver.1.9.2 以降・新制度案）の確定内容を 2027年Q1 に再監査し、必要に応じ設問・`examProfile` を更新

---

### 2.5. ITパスポート試験（IP）（[`it-passport.yaml`](./it-passport.yaml)）

- **判定**: **✅ 2026年度現行シラバス（Ver.6.4）に適合**
- **実試験プロファイル**: `120分 / 100問 / 合格600点（60%）`

| 分野 | 現行収録（50問中） | 収録比率 | 主な検証済み項目 |
| :--- | :---: | :---: | :--- |
| ストラテジ系 | `q1`〜`q18`（18問） | 36% | ガバナンス・ESG/SDGs・損益分岐点・知財/個人情報/不正アクセス法・SWOT/PPM・DX・**AI事業者ガイドライン・生成AI業務利用リスク** |
| マネジメント系 | `q19`〜`q28`（10問） | 20% | V字モデル・アジャイル/DevOps・ローコード・WBS/ガント・ITIL/SLA・BCP・システム監査 |
| テクノロジ系 | `q29`〜`q50`（22問） | 44% | 疑似言語・統計・機械学習3分類・**生成AI/LLM/RAG/ハルシネーション/プロンプト/ディープフェイク**・クラウド・WPA3/LPWA・SQL・CIA+7特性・リスク4分類 |

- **今後の制度改定ウォッチ項目**:
  - [x] Ver.6.3 / Ver.6.4 で重点追加された生成AI・LLM・RAG・AI倫理・データサイエンス領域を十分に収録
  - [ ] **2027年4月新試験制度移行**: 2027年Q1 に IPA 確定版シラバスと照合予定

---

## 3. Feature List 側の最新改定ウォッチメモ（作成前チェック用）

今後 [`FEATURE_LIST.md`](./FEATURE_LIST.md) から新規 50 問セットを作成する際の最新前提情報です。

- **Microsoft Azure AI Fundamentals**: 旧 `AI-900` は **2026年6月30日に後継試験 `AI-901` へ移行済み**。作成時は `AI-901` の公式学習ガイドを基準とする。
- **Anthropic Claude 認定**: **2026年12月7日改定版**（`CCAO-F` / `CCDV-F` / `CCA-F`、Pearson VUE、120分、合格 720/1000）を基準とする。
- **普通自動車免許（学科）**: 令和8年（2026年）4月施行の道交法改正点（受験資格・電動キックボード特定小型原付・自転車青切符制度等）を最新条文で確認してから作問する。

---

## 4. 定期検証の実行手順（Audit Playbook）

シラバス更新時または四半期ごとに以下を実行し、本ファイルの「全体サマリー」と「監査履歴」を更新します。

```bash
# 1. 全セットの Zod スキーマ・問題数・配分バランス・examProfile を自動検証
cd aws/app && npm test

# 2. 非推奨名称・最新トピックの収録状況を簡易チェック
node -e "
import fs from 'node:fs';
for (const f of ['az-900.yaml','aws-clf.yaml','gcp-essentials.yaml','fe-basic-info.yaml','it-passport.yaml']) {
  const raw = fs.readFileSync('../../concept/quiz-sets/' + f, 'utf8');
  console.log(f, {
    bytes: Buffer.byteLength(raw),
    entraId: /Entra ID/.test(raw),
    genAi: /生成AI|LLM|Gemini|Bedrock|RAG/.test(raw),
    agenticOrModelArmor: /Agentic|Model Armor|プロンプトインジェクション/.test(raw),
  });
}
"
```

### 監査履歴

| 日付 | 実施内容 | 結果・メモ |
| :--- | :--- | :--- |
| `2026-12-23` | 初回フル監査（全 5 資格 250 問 vs 2026年12月時点公式シラバス） | AZ-900 / AWS CLF-C02 / FE / IP は現行最新適合。GCP Digital Leader は 2026-08-12 改定（新配分 + Agentic AI / Model Armor）への追従項目を記録。 |
| `2026-12-24` | `gcp-essentials.yaml` v1.1 改定追従＆再監査 | 2026-08-12 改定配分（9/9/9/9/9/5問）へ完全一致させ、Agentic AI・Gemini Enterprise Agent Platform・AI Hypercomputer・AlloyDB Omni・Model Armor を収録。**全 5 資格 250 問が最新適合達成。** |
