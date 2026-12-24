import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAndValidateQuizSet } from '../src/parser.mjs';
import { DEFAULT_MAX_BYTES } from '../src/fetcher.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const quizSetsDir = path.resolve(__dirname, '../../../../concept/quiz-sets');

const EXPECTED_SETS = [
  { filename: 'az-900.yaml', id: 'az-900-fundamentals', count: 50, minPerIndex: 10 },
  { filename: 'az-104.yaml', id: 'az-104-administrator', count: 50, minPerIndex: 10 },
  { filename: 'az-305.yaml', id: 'az-305-architect', count: 50, minPerIndex: 10 },
  { filename: 'aws-clf.yaml', id: 'aws-clf-c02', count: 50, minPerIndex: 10 },
  { filename: 'aws-aif-c01.yaml', id: 'aws-aif-c01', count: 50, minPerIndex: 10 },
  { filename: 'aws-saa-c03.yaml', id: 'aws-saa-c03', count: 50, minPerIndex: 10 },
  { filename: 'gcp-essentials.yaml', id: 'gcp-cloud-essentials', count: 50, minPerIndex: 10 },
  { filename: 'gcp-ace.yaml', id: 'gcp-ace', count: 50, minPerIndex: 10 },
  { filename: 'gcp-pca.yaml', id: 'gcp-pca', count: 50, minPerIndex: 10 },
  { filename: 'fe-basic-info.yaml', id: 'ipa-fe-kihon-joho', count: 50, minPerIndex: 10 },
  { filename: 'it-passport.yaml', id: 'ipa-it-passport', count: 50, minPerIndex: 10 },
  { filename: 'fp-3kyu.yaml', id: 'fp-grade3', count: 50, minPerIndex: 10 },
  { filename: 'fp-2kyu.yaml', id: 'fp-grade2', count: 50, minPerIndex: 10 },
];

test('all 13 official-syllabus quiz sets pass strict Zod schema, count, balance, and size checks', async () => {
  const seenSetIds = new Set();

  for (const spec of EXPECTED_SETS) {
    const filePath = path.join(quizSetsDir, spec.filename);
    const raw = await fs.readFile(filePath, 'utf8');
    const byteLength = Buffer.byteLength(raw, 'utf8');

    assert.ok(
      byteLength < DEFAULT_MAX_BYTES,
      `${spec.filename} exceeds 1MB limit (${byteLength} bytes)`,
    );
    assert.ok(
      !raw.includes('<') && !raw.includes('>'),
      `${spec.filename} must not contain raw angle brackets (< or >)`,
    );

    const parsed = parseAndValidateQuizSet(raw, 'yaml');
    assert.equal(parsed.id, spec.id, `${spec.filename} id mismatch`);
    assert.ok(!seenSetIds.has(parsed.id), `Duplicate quiz set id: ${parsed.id}`);
    seenSetIds.add(parsed.id);
    assert.ok(parsed.examProfile, `${spec.filename} must define examProfile`);
    assert.ok(parsed.examProfile.examDurationMinutes > 0);
    assert.ok(parsed.examProfile.examQuestionCount > 0);
    assert.ok(
      parsed.examProfile.passingAccuracyPercent >= 60 &&
        parsed.examProfile.passingAccuracyPercent <= 80,
    );

    assert.equal(
      parsed.questions.length,
      spec.count,
      `${spec.filename} must contain exactly ${spec.count} questions`,
    );

    const prompts = new Set();
    const indexCounts = [0, 0, 0, 0];

    for (const q of parsed.questions) {
      assert.equal(q.choices.length, 4, `${spec.filename} ${q.id} must have 4 choices`);
      assert.ok(q.explanation.length > 0, `${spec.filename} ${q.id} must include an explanation`);
      assert.ok(!prompts.has(q.prompt), `${spec.filename} duplicate prompt at ${q.id}`);
      prompts.add(q.prompt);
      indexCounts[q.answerIndex] += 1;
    }

    for (let i = 0; i < 4; i += 1) {
      assert.ok(
        indexCounts[i] >= spec.minPerIndex,
        `${spec.filename} answerIndex ${i} is under-represented (${indexCounts[i]})`,
      );
    }
  }
});
