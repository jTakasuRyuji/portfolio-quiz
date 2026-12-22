import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHandler } from '../src/handler.mjs';
import { MemoryQuizStore } from '../src/store.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '../../../../concept/demo-data');

test('starts with clean 0-item storage and serves bundled demo via /api/demo', async () => {
  const store = new MemoryQuizStore();
  const handle = createHandler({ store });

  const listRes = await handle({ httpMethod: 'GET', path: '/api/quiz-sets' });
  assert.equal(listRes.statusCode, 200);
  const listBody = JSON.parse(listRes.body);
  assert.equal(listBody.count, 0);
  assert.equal(listBody.isEmpty, true);

  const demoRes = await handle({ httpMethod: 'GET', path: '/api/demo' });
  assert.equal(demoRes.statusCode, 200);
  const demoBody = JSON.parse(demoRes.body);
  assert.equal(demoBody.item.id, 'demo-alphabet-meaning');
  assert.equal(demoBody.item.sourceType, 'demo');

  // Verify DB remains untouched (0 items) after fetching demo
  const listAfter = JSON.parse((await handle({ httpMethod: 'GET', path: '/api/quiz-sets' })).body);
  assert.equal(listAfter.count, 0);
});

test('imports YAML quiz via mocked GitHub QR payload, reads it, and destroys it on DELETE', async () => {
  const store = new MemoryQuizStore();
  const sampleXml = await fs.readFile(path.join(demoDir, 'cloud-basics.xml'), 'utf8');

  const handle = createHandler({
    store,
    fetcher: async (rawUrl) => ({
      text: sampleXml,
      byteLength: Buffer.byteLength(sampleXml, 'utf8'),
      finalUrl: rawUrl,
    }),
  });

  const importRes = await handle({
    httpMethod: 'POST',
    path: '/api/quiz-sets/import',
    body: JSON.stringify({
      qrPayload:
        'myapp://load?url=' +
        encodeURIComponent(
          'https://github.com/octocat/portfolio-quiz/blob/main/concept/demo-data/cloud-basics.xml',
        ),
    }),
  });

  assert.equal(importRes.statusCode, 201);
  const imported = JSON.parse(importRes.body);
  assert.equal(imported.item.id, 'sample-multicloud-basics');
  assert.equal(imported.item.format, 'xml');
  assert.equal(
    imported.normalizedUrl,
    'https://raw.githubusercontent.com/octocat/portfolio-quiz/main/concept/demo-data/cloud-basics.xml',
  );

  // List now contains 1 item
  const listBody = JSON.parse((await handle({ httpMethod: 'GET', path: '/api/quiz-sets' })).body);
  assert.equal(listBody.count, 1);

  // DELETE destroys permanently
  const delRes = await handle({
    httpMethod: 'DELETE',
    path: '/api/quiz-sets/sample-multicloud-basics',
  });
  assert.equal(delRes.statusCode, 200);
  assert.equal(JSON.parse(delRes.body).deleted, true);

  // List returns to 0
  const listAfterDel = JSON.parse((await handle({ httpMethod: 'GET', path: '/api/quiz-sets' })).body);
  assert.equal(listAfterDel.count, 0);
});

test('rejects disallowed QR domain with HTTP 400', async () => {
  const handle = createHandler({ store: new MemoryQuizStore() });
  const res = await handle({
    httpMethod: 'POST',
    path: '/api/quiz-sets/import',
    body: JSON.stringify({ qrPayload: 'https://untrusted.example.com/quiz.yaml' }),
  });
  assert.equal(res.statusCode, 400);
  assert.equal(JSON.parse(res.body).error, 'DISALLOWED_HOST');
});
