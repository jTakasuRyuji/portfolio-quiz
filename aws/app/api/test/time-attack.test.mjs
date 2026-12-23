import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIME_ATTACK_SECONDS,
  computeExamBenchmarks,
  evaluateTimeAttack,
} from '../../web/time-attack.js';

test('60 min / 60 questions treats 3 questions in 3 minutes as exact borderline', () => {
  const profile = {
    examDurationMinutes: 60,
    examQuestionCount: 60,
    passingAccuracyPercent: 70,
    style: 'standard',
  };

  const bench = computeExamBenchmarks(profile, TIME_ATTACK_SECONDS);
  assert.equal(bench.examSecondsPerQuestion, 60);
  assert.equal(bench.minQuestionsForPace, 3);

  // 3 questions in 180s (60s/Q -> projected 60.0 min) with 100% accuracy -> BORDERLINE
  const borderline = evaluateTimeAttack({
    examProfile: profile,
    answeredCount: 3,
    correctCount: 3,
    elapsedSeconds: 180,
  });
  assert.equal(borderline.projectedFullExamMinutes, 60);
  assert.equal(borderline.paceVerdict, 'BORDERLINE');
  assert.equal(borderline.overallVerdict, 'BORDERLINE');

  // 2 questions in 180s (90s/Q -> projected 90.0 min) -> OVER
  const over = evaluateTimeAttack({
    examProfile: profile,
    answeredCount: 2,
    correctCount: 2,
    elapsedSeconds: 180,
  });
  assert.equal(over.projectedFullExamMinutes, 90);
  assert.equal(over.paceVerdict, 'OVER');
  assert.equal(over.overallVerdict, 'RETRY');

  // 4 questions in 180s (45s/Q -> projected 45.0 min) with 75% accuracy (>=70%) -> PASS
  const pass = evaluateTimeAttack({
    examProfile: profile,
    answeredCount: 4,
    correctCount: 3,
    elapsedSeconds: 180,
  });
  assert.equal(pass.projectedFullExamMinutes, 45);
  assert.equal(pass.paceVerdict, 'PASS');
  assert.equal(pass.accuracyPassed, true);
  assert.equal(pass.overallVerdict, 'PASS');
});

test('IPA FE (60% pass line, 90m/60Q) and Essentials (70% pass line, memorization coaching)', () => {
  const feJudge = evaluateTimeAttack({
    examProfile: {
      examDurationMinutes: 90,
      examQuestionCount: 60,
      passingAccuracyPercent: 60,
      style: 'standard',
    },
    answeredCount: 5,
    correctCount: 3, // 60% -> passes IPA 60% threshold
    elapsedSeconds: 180,
  });
  assert.equal(feJudge.accuracyPercent, 60);
  assert.equal(feJudge.accuracyPassed, true);
  assert.equal(feJudge.overallVerdict, 'PASS');

  const essentialsJudge = evaluateTimeAttack({
    examProfile: {
      examDurationMinutes: 45,
      examQuestionCount: 45,
      passingAccuracyPercent: 70,
      style: 'memorization',
    },
    answeredCount: 3,
    correctCount: 2, // 67% < 70%
    elapsedSeconds: 180,
  });
  assert.equal(essentialsJudge.accuracyPassed, false);
  assert.equal(essentialsJudge.overallVerdict, 'RETRY');
  assert.match(essentialsJudge.coachingMessage, /覚え問題|慣れる/);
});
