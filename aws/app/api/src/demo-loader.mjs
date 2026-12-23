import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAndValidateQuizSet } from './parser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEMO_CANDIDATE_DIRS = [
  // Bundled inside Lambda package
  path.resolve(__dirname, '../demo-data'),
  // Monorepo concept/demo-data
  path.resolve(__dirname, '../../../../concept/demo-data'),
];

const QUIZ_SETS_CANDIDATE_DIRS = [
  // Bundled inside Lambda package
  path.resolve(__dirname, '../quiz-sets'),
  // Monorepo concept/quiz-sets
  path.resolve(__dirname, '../../../../concept/quiz-sets'),
];

async function readFromDirs(dirs, filename) {
  for (const dir of dirs) {
    const filePath = path.join(dir, filename);
    try {
      const content = await fs.readFile(filePath, 'utf8');
      return { content, filePath };
    } catch {
      // Try next candidate path
    }
  }
  throw new Error(`Quiz data file not found: ${filename}`);
}

export async function loadDemoQuizSet() {
  const { content } = await readFromDirs(DEMO_CANDIDATE_DIRS, 'alphabet-quiz.yaml');
  const validated = parseAndValidateQuizSet(content, 'yaml');
  return {
    ...validated,
    format: 'yaml',
    sourceType: 'demo',
    sourceUrl: 'repo://concept/demo-data/alphabet-quiz.yaml',
    loadedAt: new Date().toISOString(),
  };
}

export const BUNDLED_SAMPLES = [
  {
    key: 'az-900',
    dir: 'quiz-sets',
    filename: 'az-900.yaml',
    format: 'yaml',
    label: 'AZ-900: Azure Fundamentals（50問 / 45分・70%）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faz-900.yaml',
  },
  {
    key: 'aws-clf',
    dir: 'quiz-sets',
    filename: 'aws-clf.yaml',
    format: 'yaml',
    label: 'AWS CLF-C02: Cloud Practitioner（50問 / 90分65問・70%）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Faws-clf.yaml',
  },
  {
    key: 'gcp-essentials',
    dir: 'quiz-sets',
    filename: 'gcp-essentials.yaml',
    format: 'yaml',
    label: 'GCP エッセンシャル: Digital Leader（50問 / 90分60問・70%）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fgcp-essentials.yaml',
  },
  {
    key: 'fe-basic-info',
    dir: 'quiz-sets',
    filename: 'fe-basic-info.yaml',
    format: 'yaml',
    label: '基本情報技術者試験（FE）（50問 / 90分60問・60%）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Ffe-basic-info.yaml',
  },
  {
    key: 'it-passport',
    dir: 'quiz-sets',
    filename: 'it-passport.yaml',
    format: 'yaml',
    label: 'ITパスポート試験（IP）（50問 / 120分100問・60%）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fquiz-sets%2Fit-passport.yaml',
  },
  {
    key: 'cloud-basics-xml',
    dir: 'demo-data',
    filename: 'cloud-basics.xml',
    format: 'xml',
    label: '3大クラウド基礎比較（XMLサンプル・3問）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2FjTakasuRyuji%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fdemo-data%2Fcloud-basics.xml',
  },
];

export async function loadBundledSample(sampleKey) {
  const sample = BUNDLED_SAMPLES.find((s) => s.key === sampleKey);
  if (!sample) {
    return null;
  }
  const dirs = sample.dir === 'quiz-sets' ? QUIZ_SETS_CANDIDATE_DIRS : DEMO_CANDIDATE_DIRS;
  const { content } = await readFromDirs(dirs, sample.filename);
  const validated = parseAndValidateQuizSet(content, sample.format);
  return {
    ...validated,
    format: sample.format,
    sourceType: sample.dir === 'quiz-sets' ? 'official-syllabus' : 'sample-qr',
    sourceUrl: `repo://concept/${sample.dir}/${sample.filename}`,
    loadedAt: new Date().toISOString(),
  };
}
