import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAndValidateQuizSet } from '../src/parser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '../../../../concept/demo-data');

test('parses and validates bundled alphabet-quiz.yaml', async () => {
  const yamlText = await fs.readFile(path.join(demoDir, 'alphabet-quiz.yaml'), 'utf8');
  const quiz = parseAndValidateQuizSet(yamlText, 'yaml');
  assert.equal(quiz.id, 'demo-alphabet-meaning');
  assert.equal(quiz.questions.length, 5);
  assert.equal(quiz.questions[0].answerIndex, 0);
});

test('parses and validates bundled cloud-basics.xml', async () => {
  const xmlText = await fs.readFile(path.join(demoDir, 'cloud-basics.xml'), 'utf8');
  const quiz = parseAndValidateQuizSet(xmlText, 'xml');
  assert.equal(quiz.id, 'sample-multicloud-basics');
  assert.equal(quiz.questions.length, 3);
  assert.equal(quiz.questions[0].answerIndex, 1);
});

test('strips XSS script tags and HTML tags during sanitization', () => {
  const maliciousYaml = `
id: xss-test-set
title: "<script>alert(1)</script>安全なタイトル<b>強調</b>"
questions:
  - id: q1
    prompt: "<img src=x onerror=alert(2)>問題文"
    choices:
      - "javascript:alert(3) 選択肢A"
      - "選択肢B"
    answerIndex: 0
`;
  const quiz = parseAndValidateQuizSet(maliciousYaml, 'yaml');
  assert.equal(quiz.title, '安全なタイトル強調');
  assert.equal(quiz.questions[0].prompt, '問題文');
  assert.ok(!quiz.questions[0].choices[0].toLowerCase().includes('javascript:'));
});

test('rejects XML with DOCTYPE / ENTITY (XXE defense)', () => {
  const xxeXml = `<?xml version="1.0"?>
<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>
<quizSet><id>xxe</id><title>&xxe;</title></quizSet>`;
  assert.throws(() => parseAndValidateQuizSet(xxeXml, 'xml'), /DOCTYPE/);
});

test('rejects out-of-bounds answerIndex via Zod refinement', () => {
  const badYaml = `
id: bad-index-set
title: Bad Index
questions:
  - id: q1
    prompt: "Question?"
    choices:
      - "Only A"
      - "Only B"
    answerIndex: 3
`;
  assert.throws(() => parseAndValidateQuizSet(badYaml, 'yaml'), /answerIndex/);
});
