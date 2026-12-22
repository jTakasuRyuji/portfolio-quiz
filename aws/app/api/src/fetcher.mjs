import { ValidationError, validateAndNormalizeQrUrl } from './url-validator.mjs';

export const DEFAULT_MAX_BYTES = 1024 * 1024; // 1 MB
export const DEFAULT_TIMEOUT_MS = 10_000; // 10 seconds
const MAX_REDIRECTS = 3;

/**
 * Safely fetches quiz content over HTTPS from a validated GitHub Raw URL.
 * Enforces timeout, 1MB payload cap, and re-validates any redirect targets.
 */
export async function fetchQuizSource(
  rawUrl,
  {
    fetchImpl = globalThis.fetch,
    maxBytes = DEFAULT_MAX_BYTES,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = {},
) {
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response;
    try {
      response = await fetchImpl(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'text/plain, application/x-yaml, text/yaml, application/xml, text/xml',
          'User-Agent': 'portfolio-quiz-aws/0.1',
        },
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new ValidationError(
          `問題集の取得がタイムアウトしました（${Math.round(timeoutMs / 1000)}秒）。`,
          'FETCH_TIMEOUT',
          504,
        );
      }
      throw new ValidationError(`問題集の取得に失敗しました: ${err.message}`, 'FETCH_NETWORK_ERROR', 502);
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new ValidationError('リダイレクト先が指定されていません。', 'INVALID_REDIRECT', 502);
      }
      if (hop === MAX_REDIRECTS) {
        throw new ValidationError('リダイレクト回数が上限を超えました。', 'TOO_MANY_REDIRECTS', 502);
      }
      const resolved = new URL(location, currentUrl).toString();
      const revalidated = validateAndNormalizeQrUrl(resolved);
      currentUrl = revalidated.rawUrl;
      continue;
    }

    if (!response.ok) {
      const statusCode = response.status === 404 ? 404 : 502;
      throw new ValidationError(
        `GitHubからの取得に失敗しました（HTTP ${response.status}）。URLと公開設定を確認してください。`,
        'UPSTREAM_HTTP_ERROR',
        statusCode,
      );
    }

    const declaredLength = Number(response.headers.get('content-length') || 0);
    if (declaredLength > maxBytes) {
      throw new ValidationError(
        `問題集ファイルサイズが上限（${Math.round(maxBytes / 1024)}KB）を超えています。`,
        'FILE_TOO_LARGE',
        413,
      );
    }

    // Stream and count exact bytes to prevent spoofed/missing Content-Length
    if (response.body && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      const chunks = [];
      let totalBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new ValidationError(
            `問題集ファイルサイズが上限（${Math.round(maxBytes / 1024)}KB）を超えています。`,
            'FILE_TOO_LARGE',
            413,
          );
        }
        chunks.push(value);
      }

      const merged = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return {
        text: new TextDecoder('utf-8').decode(merged),
        byteLength: totalBytes,
        finalUrl: currentUrl,
      };
    }

    // Fallback for test mock responses without ReadableStream
    const text = await response.text();
    const byteLength = Buffer.byteLength(text, 'utf8');
    if (byteLength > maxBytes) {
      throw new ValidationError(
        `問題集ファイルサイズが上限（${Math.round(maxBytes / 1024)}KB）を超えています。`,
        'FILE_TOO_LARGE',
        413,
      );
    }
    return { text, byteLength, finalUrl: currentUrl };
  }

  throw new ValidationError('リダイレクト回数が上限を超えました。', 'TOO_MANY_REDIRECTS', 502);
}
