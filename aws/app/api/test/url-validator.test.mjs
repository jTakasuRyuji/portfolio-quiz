import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAndNormalizeQrUrl } from '../src/url-validator.mjs';

test('accepts valid raw.githubusercontent.com YAML URL', () => {
  const res = validateAndNormalizeQrUrl(
    'https://raw.githubusercontent.com/octocat/quiz-repo/main/sets/demo.yaml',
  );
  assert.equal(res.rawUrl, 'https://raw.githubusercontent.com/octocat/quiz-repo/main/sets/demo.yaml');
  assert.equal(res.format, 'yaml');
  assert.equal(res.isDeepLink, false);
});

test('normalizes github.com blob URL to raw.githubusercontent.com', () => {
  const res = validateAndNormalizeQrUrl(
    'https://github.com/octocat/quiz-repo/blob/main/concept/demo-data/cloud-basics.xml',
  );
  assert.equal(
    res.rawUrl,
    'https://raw.githubusercontent.com/octocat/quiz-repo/main/concept/demo-data/cloud-basics.xml',
  );
  assert.equal(res.format, 'xml');
  assert.equal(res.isDeepLink, false);
});

test('unwraps myapp://load?url=... deep link and normalizes blob URL', () => {
  const deepLink =
    'myapp://load?url=' +
    encodeURIComponent('https://github.com/octocat/quiz-repo/blob/main/quiz.yml');
  const res = validateAndNormalizeQrUrl(deepLink);
  assert.equal(res.rawUrl, 'https://raw.githubusercontent.com/octocat/quiz-repo/main/quiz.yml');
  assert.equal(res.format, 'yaml');
  assert.equal(res.isDeepLink, true);
});

test('rejects non-HTTPS URLs', () => {
  assert.throws(
    () => validateAndNormalizeQrUrl('http://raw.githubusercontent.com/a/b/main/c.yaml'),
    /HTTPS/,
  );
});

test('rejects non-GitHub domains (SSRF prevention)', () => {
  assert.throws(
    () => validateAndNormalizeQrUrl('https://evil.example.com/a/b/main/c.yaml'),
    /許可されていないドメイン/,
  );
  assert.throws(
    () => validateAndNormalizeQrUrl('https://169.254.169.254/latest/meta-data/c.yaml'),
    /許可されていないドメイン/,
  );
});

test('rejects unsupported file extensions and path traversal', () => {
  assert.throws(
    () => validateAndNormalizeQrUrl('https://raw.githubusercontent.com/a/b/main/c.json'),
    /\.yaml \/ \.yml \/ \.xml/,
  );
  assert.throws(
    () => validateAndNormalizeQrUrl('https://raw.githubusercontent.com/a/b/main/%2e%2e/secret.yaml'),
    /パストラバーサル/,
  );
});
