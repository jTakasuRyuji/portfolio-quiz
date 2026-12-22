const ALLOWED_HOSTS = new Set(['github.com', 'raw.githubusercontent.com']);
const ALLOWED_DEEP_LINK_SCHEMES = new Set(['myapp:', 'portfolio-quiz:']);
const MAX_PAYLOAD_LENGTH = 2048;

export class ValidationError extends Error {
  constructor(message, code = 'VALIDATION_ERROR', statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

/**
 * Unwraps a supported deep link (e.g. myapp://load?url=...) or returns the raw URL string.
 */
function unwrapQrPayload(payload) {
  if (typeof payload !== 'string') {
    throw new ValidationError('QRコードのペイロードが不正です。文字列を指定してください。', 'INVALID_PAYLOAD');
  }

  const trimmed = payload.trim();
  if (!trimmed) {
    throw new ValidationError('QRコードの内容が空です。', 'EMPTY_PAYLOAD');
  }
  if (trimmed.length > MAX_PAYLOAD_LENGTH) {
    throw new ValidationError('QRコードのURLが長すぎます（上限2048文字）。', 'PAYLOAD_TOO_LONG');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError('有効なURLまたはディープリンク形式ではありません。', 'MALFORMED_URL');
  }

  if (ALLOWED_DEEP_LINK_SCHEMES.has(parsed.protocol)) {
    const action = (parsed.hostname || parsed.pathname.replace(/^\/+/, '')).toLowerCase();
    if (action !== 'load') {
      throw new ValidationError(
        `サポートされていないディープリンク操作です: ${action}`,
        'UNSUPPORTED_DEEPLINK_ACTION',
      );
    }
    const targetUrl = parsed.searchParams.get('url');
    if (!targetUrl) {
      throw new ValidationError('ディープリンクに url パラメータが含まれていません。', 'MISSING_DEEPLINK_URL');
    }
    return { candidateUrl: targetUrl.trim(), isDeepLink: true };
  }

  return { candidateUrl: trimmed, isDeepLink: false };
}

/**
 * Validates that a URL is HTTPS on GitHub (github.com or raw.githubusercontent.com),
 * normalizes GitHub blob URLs to raw.githubusercontent.com, and verifies YAML/XML extension.
 */
export function validateAndNormalizeQrUrl(qrPayload) {
  const { candidateUrl, isDeepLink } = unwrapQrPayload(qrPayload);

  let url;
  try {
    url = new URL(candidateUrl);
  } catch {
    throw new ValidationError('指定された問題集URLの形式が不正です。', 'MALFORMED_TARGET_URL');
  }

  if (url.protocol !== 'https:') {
    throw new ValidationError('セキュリティのため HTTPS のURLのみ許可されています。', 'HTTPS_REQUIRED');
  }

  if (url.username || url.password) {
    throw new ValidationError('認証情報を含むURLは使用できません。', 'CREDENTIALS_FORBIDDEN');
  }

  if (url.port && url.port !== '443') {
    throw new ValidationError('標準HTTPSポート（443）以外は許可されていません。', 'INVALID_PORT');
  }

  const host = url.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) {
    throw new ValidationError(
      `許可されていないドメインです（${host}）。github.com または raw.githubusercontent.com のみ利用できます。`,
      'DISALLOWED_HOST',
    );
  }

  // Block path traversal segments in raw input (before WHATWG URL dot-segment normalization) and decoded path
  const rawPathPart = candidateUrl.split(/[?#]/)[0];
  if (/(?:^|\/)(?:\.\.|%2e%2e|%2e\.|\.%2e)(?:\/|$)/i.test(rawPathPart)) {
    throw new ValidationError('不正なパス指定（パストラバーサル）が検出されました。', 'PATH_TRAVERSAL');
  }
  const decodedPath = decodeURIComponent(url.pathname);
  const segments = decodedPath.split('/').filter(Boolean);
  if (segments.some((seg) => seg === '..' || seg === '.')) {
    throw new ValidationError('不正なパス指定（パストラバーサル）が検出されました。', 'PATH_TRAVERSAL');
  }

  let normalizedUrl;
  if (host === 'github.com') {
    // Expected: /<owner>/<repo>/blob/<ref>/<path...> or /<owner>/<repo>/raw/<ref>/<path...>
    if (segments.length < 5 || (segments[2] !== 'blob' && segments[2] !== 'raw')) {
      throw new ValidationError(
        'GitHubのファイルURLは https://github.com/<owner>/<repo>/blob/<branch>/<file> 形式で指定してください。',
        'INVALID_GITHUB_BLOB_URL',
      );
    }
    const [owner, repo, , ...rest] = segments;
    normalizedUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${rest.join('/')}`;
  } else {
    // raw.githubusercontent.com/<owner>/<repo>/<ref>/<path...>
    if (segments.length < 4) {
      throw new ValidationError(
        'GitHub Raw URLのパスが不足しています。',
        'INVALID_GITHUB_RAW_URL',
      );
    }
    normalizedUrl = `https://raw.githubusercontent.com/${segments.join('/')}`;
  }

  const lowerPath = normalizedUrl.toLowerCase();
  let format;
  if (lowerPath.endsWith('.yaml') || lowerPath.endsWith('.yml')) {
    format = 'yaml';
  } else if (lowerPath.endsWith('.xml')) {
    format = 'xml';
  } else {
    throw new ValidationError(
      '問題集ファイルは .yaml / .yml / .xml 形式のみ対応しています。',
      'UNSUPPORTED_EXTENSION',
    );
  }

  return {
    originalUrl: candidateUrl,
    rawUrl: normalizedUrl,
    format,
    isDeepLink,
  };
}
