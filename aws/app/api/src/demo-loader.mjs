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

async function readDemoFile(filename) {
  for (const dir of DEMO_CANDIDATE_DIRS) {
    const filePath = path.join(dir, filename);
    try {
      const content = await fs.readFile(filePath, 'utf8');
      return { content, filePath };
    } catch {
      // Try next candidate path
    }
  }
  throw new Error(`Demo data file not found: ${filename}`);
}

export async function loadDemoQuizSet() {
  const { content } = await readDemoFile('alphabet-quiz.yaml');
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
    key: 'cloud-basics-xml',
    filename: 'cloud-basics.xml',
    format: 'xml',
    label: '3大クラウド基礎比較（XMLサンプル）',
    sampleQrPayload:
      'myapp://load?url=https%3A%2F%2Fgithub.com%2Fexample%2Fportfolio-quiz%2Fblob%2Fmain%2Fconcept%2Fdemo-data%2Fcloud-basics.xml',
  },
  {
    key: 'alphabet-yaml',
    filename: 'alphabet-quiz.yaml',
    format: 'yaml',
    label: 'アルファベットとその意味（YAMLデモ）',
    sampleQrPayload:
      'https://github.com/example/portfolio-quiz/blob/main/concept/demo-data/alphabet-quiz.yaml',
  },
];

export async function loadBundledSample(sampleKey) {
  const sample = BUNDLED_SAMPLES.find((s) => s.key === sampleKey);
  if (!sample) {
    return null;
  }
  const { content } = await readDemoFile(sample.filename);
  const validated = parseAndValidateQuizSet(content, sample.format);
  return {
    ...validated,
    format: sample.format,
    sourceType: 'sample-qr',
    sourceUrl: `repo://concept/demo-data/${sample.filename}`,
    loadedAt: new Date().toISOString(),
  };
}
