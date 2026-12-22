import { BUNDLED_SAMPLES, loadBundledSample, loadDemoQuizSet } from './demo-loader.mjs';
import { fetchQuizSource } from './fetcher.mjs';
import { parseAndValidateQuizSet } from './parser.mjs';
import { createStoreFromEnv } from './store.mjs';
import { ValidationError, validateAndNormalizeQrUrl } from './url-validator.mjs';

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(payload),
  };
}

function normalizePath(event) {
  const raw = event.rawPath || event.path || '/';
  // Strip API Gateway stage prefix if present (e.g. /v1/api/... -> /api/...)
  const apiIdx = raw.indexOf('/api/');
  if (apiIdx >= 0) {
    return raw.slice(apiIdx);
  }
  if (raw.endsWith('/api')) {
    return '/api';
  }
  return raw;
}

function parseJsonBody(event) {
  if (!event.body) {
    return {};
  }
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    return JSON.parse(raw);
  } catch {
    throw new ValidationError('リクエストボディが有効なJSONではありません。', 'INVALID_JSON');
  }
}

export function createHandler({
  store = createStoreFromEnv(),
  fetcher = fetchQuizSource,
  demoLoader = loadDemoQuizSet,
  sampleLoader = loadBundledSample,
} = {}) {
  return async function handleRequest(event) {
    const method = (event.httpMethod || event.requestContext?.http?.method || 'GET').toUpperCase();
    const pathname = normalizePath(event);

    if (method === 'OPTIONS') {
      return { statusCode: 204, headers: CORS_HEADERS, body: '' };
    }

    try {
      // GET /api/health
      if (method === 'GET' && pathname === '/api/health') {
        return jsonResponse(200, {
          status: 'ok',
          service: 'portfolio-quiz-aws',
          version: '0.1.0',
          storage: store.kind,
          timestamp: new Date().toISOString(),
        });
      }

      // GET /api/demo — returns bundled demo YAML (used automatically when DB has 0 sets)
      if (method === 'GET' && pathname === '/api/demo') {
        const demoSet = await demoLoader();
        return jsonResponse(200, { item: demoSet });
      }

      // GET /api/samples — returns sample QR metadata for testing YAML/XML flows
      if (method === 'GET' && pathname === '/api/samples') {
        return jsonResponse(200, { samples: BUNDLED_SAMPLES });
      }

      // GET /api/quiz-sets — lists persisted quiz sets (clean 0-item state after deploy)
      if (method === 'GET' && pathname === '/api/quiz-sets') {
        const items = await store.list();
        return jsonResponse(200, {
          items,
          count: items.length,
          isEmpty: items.length === 0,
          storage: store.kind,
        });
      }

      // POST /api/quiz-sets/import — loads quiz set from validated GitHub URL or deep link
      if (method === 'POST' && pathname === '/api/quiz-sets/import') {
        const body = parseJsonBody(event);
        const validatedUrl = validateAndNormalizeQrUrl(body.qrPayload);
        const fetched = await fetcher(validatedUrl.rawUrl);
        const quizSet = parseAndValidateQuizSet(fetched.text, validatedUrl.format);

        const storedItem = {
          ...quizSet,
          format: validatedUrl.format,
          sourceType: validatedUrl.isDeepLink ? 'qr-deeplink' : 'qr-github',
          sourceUrl: validatedUrl.rawUrl,
          originalUrl: validatedUrl.originalUrl,
          byteLength: fetched.byteLength,
          loadedAt: new Date().toISOString(),
        };

        await store.put(storedItem);
        return jsonResponse(201, {
          item: storedItem,
          normalizedUrl: validatedUrl.rawUrl,
        });
      }

      // POST /api/quiz-sets/import-sample — imports one of the bundled repo samples (YAML/XML) for offline demos
      if (method === 'POST' && pathname === '/api/quiz-sets/import-sample') {
        const body = parseJsonBody(event);
        const sample = await sampleLoader(body.sampleKey);
        if (!sample) {
          throw new ValidationError('指定されたサンプルキーが見つかりません。', 'SAMPLE_NOT_FOUND', 404);
        }
        await store.put(sample);
        return jsonResponse(201, { item: sample });
      }

      // GET or DELETE /api/quiz-sets/:id
      const itemMatch = pathname.match(/^\/api\/quiz-sets\/([^/]+)$/);
      if (itemMatch) {
        const id = decodeURIComponent(itemMatch[1]);
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,63}$/.test(id)) {
          throw new ValidationError('問題セットIDの形式が不正です。', 'INVALID_ID', 400);
        }

        if (method === 'GET') {
          const item = await store.get(id);
          if (!item) {
            return jsonResponse(404, { error: 'NOT_FOUND', message: '問題セットが見つかりません。' });
          }
          return jsonResponse(200, { item });
        }

        if (method === 'DELETE') {
          const deleted = await store.delete(id);
          if (!deleted) {
            return jsonResponse(404, { error: 'NOT_FOUND', message: '削除対象の問題セットが見つかりません。' });
          }
          return jsonResponse(200, { deleted: true, id });
        }
      }

      return jsonResponse(404, { error: 'ROUTE_NOT_FOUND', message: `Not found: ${method} ${pathname}` });
    } catch (err) {
      if (err instanceof ValidationError) {
        return jsonResponse(err.statusCode, {
          error: err.code,
          message: err.message,
        });
      }
      console.error('[portfolio-quiz-api] Unexpected error:', err);
      return jsonResponse(500, {
        error: 'INTERNAL_SERVER_ERROR',
        message: 'サーバー内部エラーが発生しました。',
      });
    }
  };
}

let defaultHandler;
export async function handler(event) {
  if (!defaultHandler) {
    defaultHandler = createHandler();
  }
  return defaultHandler(event);
}
