import yaml from 'js-yaml';
import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';
import { sanitizeObject, sanitizeText } from './sanitizer.mjs';
import { ValidationError } from './url-validator.mjs';

const questionSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-zA-Z0-9_-]{1,32}$/, '問題IDは英数字・ハイフン・アンダースコア（1〜32文字）で指定してください。'),
    prompt: z.string().min(1, '問題文が空です。').max(500, '問題文は500文字以内にしてください。'),
    choices: z
      .array(z.string().min(1, '選択肢が空です。').max(200, '選択肢は200文字以内にしてください。'))
      .min(2, '選択肢は2つ以上必要です。')
      .max(6, '選択肢は6つ以下にしてください。'),
    answerIndex: z.coerce
      .number()
      .int('answerIndex は整数で指定してください。')
      .min(0, 'answerIndex は0以上で指定してください。')
      .max(5, 'answerIndex は5以下で指定してください。'),
    explanation: z.string().max(600, '解説は600文字以内にしてください。').optional().default(''),
  })
  .strict()
  .refine((q) => q.answerIndex < q.choices.length, {
    message: 'answerIndex が選択肢の数を超えています。',
    path: ['answerIndex'],
  });

const examProfileSchema = z
  .object({
    examDurationMinutes: z.coerce.number().int().min(1).max(600),
    examQuestionCount: z.coerce.number().int().min(1).max(500),
    passingAccuracyPercent: z.coerce.number().int().min(1).max(100),
    style: z.enum(['memorization', 'standard']).optional().default('standard'),
    note: z.string().max(240).optional().default(''),
  })
  .strict();

export const quizSetSchema = z
  .object({
    id: z
      .string()
      .regex(
        /^[a-zA-Z0-9][a-zA-Z0-9_-]{2,63}$/,
        '問題セットIDは英数字始まり・英数字/ハイフン/アンダースコア（3〜64文字）で指定してください。',
      ),
    title: z.string().min(1, 'タイトルは必須です。').max(120, 'タイトルは120文字以内にしてください。'),
    description: z.string().max(500, '説明文は500文字以内にしてください。').optional().default(''),
    category: z.string().max(40, 'カテゴリは40文字以内にしてください。').optional().default('General'),
    author: z.string().max(60, '作成者は60文字以内にしてください。').optional().default('unknown'),
    version: z.coerce.string().max(20, 'バージョンは20文字以内にしてください。').optional().default('1.0'),
    examProfile: examProfileSchema.optional(),
    questions: z
      .array(questionSchema)
      .min(1, '問題は1問以上必要です。')
      .max(100, '問題数は100問以下にしてください。'),
  })
  .strict()
  .refine(
    (set) => {
      const ids = new Set(set.questions.map((q) => q.id));
      return ids.size === set.questions.length;
    },
    {
      message: '問題セット内で問題IDが重複しています。',
      path: ['questions'],
    },
  );

const xmlParser = new XMLParser({
  ignoreAttributes: true,
  processEntities: false, // Mitigate XXE / billion-laughs entity expansion
  trimValues: true,
  parseTagValue: false, // Keep strings as strings; Zod handles integer coercion safely
  isArray: (tagName) => tagName === 'question' || tagName === 'choice',
});

function normalizeXmlStructure(parsed) {
  const root = parsed?.quizSet;
  if (!root || typeof root !== 'object') {
    throw new ValidationError('XMLのルート要素 <quizSet> が見つかりません。', 'INVALID_XML_ROOT');
  }

  const rawQuestions = root.questions?.question ?? [];
  const questions = (Array.isArray(rawQuestions) ? rawQuestions : [rawQuestions]).map((q) => {
    const rawChoices = q?.choices?.choice ?? [];
    const choices = Array.isArray(rawChoices) ? rawChoices : [rawChoices];
    return {
      id: q?.id,
      prompt: q?.prompt,
      choices,
      answerIndex: q?.answerIndex,
      ...(q?.explanation !== undefined ? { explanation: q.explanation } : {}),
    };
  });

  return {
    id: root.id,
    title: root.title,
    ...(root.description !== undefined ? { description: root.description } : {}),
    ...(root.category !== undefined ? { category: root.category } : {}),
    ...(root.author !== undefined ? { author: root.author } : {}),
    ...(root.version !== undefined ? { version: root.version } : {}),
    ...(root.examProfile !== undefined ? { examProfile: root.examProfile } : {}),
    questions,
  };
}

/**
 * Parses YAML or XML quiz content, sanitizes strings, and validates against quizSetSchema.
 */
export function parseAndValidateQuizSet(rawContent, format) {
  if (typeof rawContent !== 'string' || !rawContent.trim()) {
    throw new ValidationError('問題集ファイルの内容が空です。', 'EMPTY_CONTENT');
  }

  let parsed;
  if (format === 'yaml') {
    try {
      parsed = yaml.load(rawContent, { schema: yaml.JSON_SCHEMA });
    } catch (err) {
      throw new ValidationError(`YAMLの構文エラーです: ${err.message}`, 'YAML_PARSE_ERROR');
    }
  } else if (format === 'xml') {
    // Reject DOCTYPE / ENTITY declarations explicitly as defense-in-depth
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(rawContent)) {
      throw new ValidationError('セキュリティのため DOCTYPE / ENTITY 宣言を含むXMLは許可されていません。', 'XML_DOCTYPE_FORBIDDEN');
    }
    try {
      const xmlObj = xmlParser.parse(rawContent);
      parsed = normalizeXmlStructure(xmlObj);
    } catch (err) {
      if (err instanceof ValidationError) throw err;
      throw new ValidationError(`XMLの構文エラーです: ${err.message}`, 'XML_PARSE_ERROR');
    }
  } else {
    throw new ValidationError(`未対応のファイル形式です: ${format}`, 'UNSUPPORTED_FORMAT');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ValidationError('問題集データのルート構造がオブジェクトではありません。', 'INVALID_ROOT_STRUCTURE');
  }

  const sanitized = sanitizeObject(parsed);
  // Ensure version stays string before Zod validation if YAML parsed numeric version
  if (sanitized.version !== undefined) {
    sanitized.version = sanitizeText(sanitized.version);
  }

  const result = quizSetSchema.safeParse(sanitized);
  if (!result.success) {
    const details = result.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join(' / ');
    throw new ValidationError(`スキーマ検証エラー: ${details}`, 'SCHEMA_VALIDATION_ERROR');
  }

  return result.data;
}
