export const TIME_ATTACK_SECONDS = 180; // 3 minutes

export const DEFAULT_EXAM_PROFILE = Object.freeze({
  examDurationMinutes: 60,
  examQuestionCount: 60,
  passingAccuracyPercent: 70,
  style: 'standard',
  note: '標準基準（60分・60問・合格ライン70%）：3分で3問が実試験ペースのギリギリラインです。',
});

/**
 * Resolves a quiz set's exam profile with safe defaults (60min / 60Q / 70%).
 */
export function resolveExamProfile(quizSet) {
  const raw = quizSet?.examProfile;
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_EXAM_PROFILE };
  }
  return {
    examDurationMinutes: Number(raw.examDurationMinutes) || DEFAULT_EXAM_PROFILE.examDurationMinutes,
    examQuestionCount: Number(raw.examQuestionCount) || DEFAULT_EXAM_PROFILE.examQuestionCount,
    passingAccuracyPercent:
      Number(raw.passingAccuracyPercent) || DEFAULT_EXAM_PROFILE.passingAccuracyPercent,
    style: raw.style === 'memorization' ? 'memorization' : 'standard',
    note: raw.note || DEFAULT_EXAM_PROFILE.note,
  };
}

/**
 * Computes real-exam pace benchmarks for a 3-minute (180s) Time Attack session.
 * Example: 60 min / 60 questions -> 60s/Q -> 3.0 questions in 3 min is the exact borderline.
 */
export function computeExamBenchmarks(profile, timeLimitSeconds = TIME_ATTACK_SECONDS) {
  const examSecondsPerQuestion = (profile.examDurationMinutes * 60) / profile.examQuestionCount;
  const exactQuestionsInWindow = timeLimitSeconds / examSecondsPerQuestion;
  const minQuestionsForPace = Math.max(1, Math.ceil(exactQuestionsInWindow - 1e-9));

  return {
    timeLimitSeconds,
    examDurationMinutes: profile.examDurationMinutes,
    examQuestionCount: profile.examQuestionCount,
    passingAccuracyPercent: profile.passingAccuracyPercent,
    style: profile.style,
    examSecondsPerQuestion: Number(examSecondsPerQuestion.toFixed(1)),
    exactQuestionsInWindow: Number(exactQuestionsInWindow.toFixed(2)),
    minQuestionsForPace,
  };
}

/**
 * Evaluates a completed 3-minute Time Attack run against both:
 * 1) Real-exam passing accuracy threshold
 * 2) Real-exam pace / projected full-exam duration
 */
export function evaluateTimeAttack({
  examProfile,
  answeredCount,
  correctCount,
  elapsedSeconds,
  timeLimitSeconds = TIME_ATTACK_SECONDS,
}) {
  const profile = resolveExamProfile({ examProfile });
  const benchmarks = computeExamBenchmarks(profile, timeLimitSeconds);

  const safeAnswered = Math.max(0, Number(answeredCount) || 0);
  const safeCorrect = Math.min(safeAnswered, Math.max(0, Number(correctCount) || 0));
  const safeElapsed = Math.max(1, Math.min(timeLimitSeconds, Number(elapsedSeconds) || timeLimitSeconds));

  const accuracyPercent = safeAnswered > 0 ? Math.round((safeCorrect / safeAnswered) * 100) : 0;
  const accuracyPassed = safeAnswered > 0 && accuracyPercent >= benchmarks.passingAccuracyPercent;

  const userSecondsPerQuestion = safeAnswered > 0 ? safeElapsed / safeAnswered : Infinity;
  const projectedFullExamMinutes =
    safeAnswered > 0 ? (userSecondsPerQuestion * benchmarks.examQuestionCount) / 60 : Infinity;

  let paceVerdict;
  let paceLabel;
  if (safeAnswered === 0) {
    paceVerdict = 'OVER';
    paceLabel = '未解答（時間切れ）';
  } else if (projectedFullExamMinutes > benchmarks.examDurationMinutes + 0.05) {
    paceVerdict = 'OVER';
    paceLabel = '時間超過ペース';
  } else if (projectedFullExamMinutes >= benchmarks.examDurationMinutes * 0.9) {
    paceVerdict = 'BORDERLINE';
    paceLabel = 'ギリギリライン';
  } else {
    paceVerdict = 'PASS';
    paceLabel = '余裕ペース（実試験時間内）';
  }

  let overallVerdict;
  let overallLabel;
  if (accuracyPassed && paceVerdict === 'PASS') {
    overallVerdict = 'PASS';
    overallLabel = '合格圏内（正答率・時間ペースともにクリア）';
  } else if (accuracyPassed && paceVerdict === 'BORDERLINE') {
    overallVerdict = 'BORDERLINE';
    overallLabel = 'ギリギリ合格ライン（正答率クリア・時間に余裕を作ろう）';
  } else if (!accuracyPassed && paceVerdict !== 'OVER') {
    overallVerdict = 'RETRY';
    overallLabel = 'スピードOK・正答率アップが必要';
  } else if (accuracyPassed && paceVerdict === 'OVER') {
    overallVerdict = 'RETRY';
    overallLabel = '正答率OK・実試験時間を超過するペース';
  } else {
    overallVerdict = 'RETRY';
    overallLabel = '要対策（正答率・解答スピードの両面を強化）';
  }

  const timeDeltaMinutes = Number.isFinite(projectedFullExamMinutes)
    ? Number((projectedFullExamMinutes - benchmarks.examDurationMinutes).toFixed(1))
    : null;

  let coachingMessage;
  if (profile.style === 'memorization') {
    if (overallVerdict === 'PASS') {
      coachingMessage =
        'エッセンシャル系の知識問題として理想的なテンポです！この反射速度を保ちながら、別セットや周回でさらに盤石にしましょう。';
    } else if (paceVerdict === 'OVER' || paceVerdict === 'BORDERLINE') {
      coachingMessage =
        'エッセンシャル試験は覚え問題が中心のため「迷わず即答して慣れる」ことが目標です。解説を確認して繰り返し3分タイムアタックを回しましょう。';
    } else {
      coachingMessage =
        'テンポは良好です！エッセンシャル系は頻出サービス名と役割の結び付けがカギなので、間違えた問題の解説を押さえて再挑戦しましょう。';
    }
  } else if (overallVerdict === 'PASS') {
    coachingMessage =
      '実試験の制限時間・合格正答率ともにクリアペースです！本番でも見直し時間を確保できる良好な仕上がりです。';
  } else if (paceVerdict === 'OVER') {
    coachingMessage =
      '1問あたりの所要時間が実試験の上限を超えています。知識問題は即答し、計算・読解問題に時間を残す配分を意識しましょう。';
  } else {
    coachingMessage =
      '時間ペースは実試験水準です。正答率を合格ライン以上に引き上げるため、解説レビューで弱点分野を補強しましょう。';
  }

  return {
    benchmarks,
    answeredCount: safeAnswered,
    correctCount: safeCorrect,
    elapsedSeconds: safeElapsed,
    accuracyPercent,
    accuracyPassed,
    userSecondsPerQuestion: Number.isFinite(userSecondsPerQuestion)
      ? Number(userSecondsPerQuestion.toFixed(1))
      : null,
    projectedFullExamMinutes: Number.isFinite(projectedFullExamMinutes)
      ? Number(projectedFullExamMinutes.toFixed(1))
      : null,
    timeDeltaMinutes,
    paceVerdict,
    paceLabel,
    overallVerdict,
    overallLabel,
    coachingMessage,
  };
}
