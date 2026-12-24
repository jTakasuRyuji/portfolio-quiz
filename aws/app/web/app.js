import {
  TIME_ATTACK_SECONDS,
  computeExamBenchmarks,
  evaluateTimeAttack,
  resolveExamProfile,
} from './time-attack.js';

const CACHE_KEY = 'portfolio-quiz:v0.1:bookshelf-cache';
const API_BASE = window.PORTFOLIO_QUIZ_API_BASE || '';

const SPINE_COLORS = [
  'var(--spine-1)',
  'var(--spine-2)',
  'var(--spine-3)',
  'var(--spine-4)',
  'var(--spine-5)',
];

const state = {
  books: [],
  samples: [],
  isDemoMode: false,
  storageKind: 'unknown',
  activeQuiz: null,
  activeQuestions: [],
  playMode: 'normal', // 'normal' | 'time-attack'
  currentIndex: 0,
  answered: false,
  score: 0,
  streak: 0,
  maxStreak: 0,
  history: [],
  attackStartedAtMs: 0,
  attackRemainingSeconds: TIME_ATTACK_SECONDS,
  attackTimerId: null,
  pendingDeleteBook: null,
  cameraStream: null,
  scanFrameId: null,
};

const dom = {
  storageBadge: document.getElementById('storage-badge'),
  statusBanner: document.getElementById('status-banner'),
  bookshelfView: document.getElementById('bookshelf-view'),
  bookshelfSummary: document.getElementById('bookshelf-summary'),
  bookshelfGrid: document.getElementById('bookshelf-grid'),
  refreshShelfBtn: document.getElementById('refresh-shelf-btn'),
  openQrModalBtn: document.getElementById('open-qr-modal-btn'),

  quizView: document.getElementById('quiz-view'),
  backToShelfBtn: document.getElementById('back-to-shelf-btn'),
  quizModeBadge: document.getElementById('quiz-mode-badge'),
  quizProgressText: document.getElementById('quiz-progress-text'),
  quizProgressBar: document.getElementById('quiz-progress-bar'),
  quizScoreLive: document.getElementById('quiz-score-live'),
  timeAttackHud: document.getElementById('time-attack-hud'),
  hudTimer: document.getElementById('hud-timer'),
  hudPaceTarget: document.getElementById('hud-pace-target'),
  hudExamRule: document.getElementById('hud-exam-rule'),
  finishAttackBtn: document.getElementById('finish-attack-btn'),
  quizSetCategory: document.getElementById('quiz-set-category'),
  quizSetTitle: document.getElementById('quiz-set-title'),
  questionPrompt: document.getElementById('question-prompt'),
  choicesContainer: document.getElementById('choices-container'),
  feedbackBox: document.getElementById('feedback-box'),
  feedbackVerdict: document.getElementById('feedback-verdict'),
  feedbackExplanation: document.getElementById('feedback-explanation'),
  nextQuestionBtn: document.getElementById('next-question-btn'),

  resultView: document.getElementById('result-view'),
  resultEyebrow: document.getElementById('result-eyebrow'),
  resultBookTitle: document.getElementById('result-book-title'),
  judgePanel: document.getElementById('judge-panel'),
  judgeBadge: document.getElementById('judge-badge'),
  judgeHeadline: document.getElementById('judge-headline'),
  judgeAccuracyDetail: document.getElementById('judge-accuracy-detail'),
  judgePaceDetail: document.getElementById('judge-pace-detail'),
  judgeNote: document.getElementById('judge-note'),
  judgeCoaching: document.getElementById('judge-coaching'),
  resultScore: document.getElementById('result-score'),
  resultAccuracy: document.getElementById('result-accuracy'),
  resultThirdLabel: document.getElementById('result-third-label'),
  resultStreak: document.getElementById('result-streak'),
  retryQuizBtn: document.getElementById('retry-quiz-btn'),
  switchModeBtn: document.getElementById('switch-mode-btn'),
  resultToShelfBtn: document.getElementById('result-to-shelf-btn'),
  reviewList: document.getElementById('review-list'),

  qrModal: document.getElementById('qr-modal'),
  closeQrModalBtn: document.getElementById('close-qr-modal-btn'),
  qrCancelBtn: document.getElementById('qr-cancel-btn'),
  qrForm: document.getElementById('qr-import-form'),
  qrInput: document.getElementById('qr-payload-input'),
  qrPreviewBox: document.getElementById('qr-preview-box'),
  qrErrorText: document.getElementById('qr-error-text'),
  qrSubmitBtn: document.getElementById('qr-submit-btn'),
  toggleCameraBtn: document.getElementById('toggle-camera-btn'),
  cameraStage: document.getElementById('camera-stage'),
  qrVideo: document.getElementById('qr-video'),
  cameraStatus: document.getElementById('camera-status'),
  sampleSelect: document.getElementById('sample-select'),
  importSampleBtn: document.getElementById('import-sample-btn'),

  deleteModal: document.getElementById('delete-modal'),
  deleteMessage: document.getElementById('delete-modal-message'),
  deleteNoBtn: document.getElementById('delete-no-btn'),
  deleteYesBtn: document.getElementById('delete-yes-btn'),
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function shuffleQuestions(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showBanner(message, type = 'info') {
  dom.statusBanner.textContent = '';
  dom.statusBanner.className = `status-banner ${type}`;
  dom.statusBanner.appendChild(el('span', '', message));
  const closeBtn = el('button', 'btn btn-ghost btn-sm', '閉じる');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dom.statusBanner.classList.add('hidden'));
  dom.statusBanner.appendChild(closeBtn);
}

function hideBanner() {
  dom.statusBanner.classList.add('hidden');
}

function saveLocalCache(items) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), items }));
  } catch {
    // Ignore storage quota errors
  }
}

function loadLocalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
}

function stopAttackTimer() {
  if (state.attackTimerId) {
    clearInterval(state.attackTimerId);
    state.attackTimerId = null;
  }
}

function switchView(viewName) {
  if (viewName !== 'quiz') {
    stopAttackTimer();
  }
  dom.bookshelfView.classList.toggle('hidden', viewName !== 'bookshelf');
  dom.quizView.classList.toggle('hidden', viewName !== 'quiz');
  dom.resultView.classList.toggle('hidden', viewName !== 'result');
}

async function loadSamplesCatalog() {
  try {
    const data = await apiFetch('/api/samples');
    state.samples = Array.isArray(data.samples) ? data.samples : [];
  } catch {
    state.samples = [
      { key: 'az-900', label: 'AZ-900: Azure Fundamentals（50問 / 45分・70%）' },
      { key: 'az-104', label: 'AZ-104: Azure Administrator Associate（50問 / 100分・70%）' },
      { key: 'az-305', label: 'AZ-305: Azure Solutions Architect Expert（50問 / 100分・70%）' },
      { key: 'aws-clf', label: 'AWS CLF-C02: Cloud Practitioner（50問 / 90分65問・70%）' },
      { key: 'aws-aif-c01', label: 'AWS AIF-C01: AI Practitioner（50問 / 90分65問・70%）' },
      { key: 'aws-saa-c03', label: 'AWS SAA-C03: Solutions Architect - Associate（50問 / 130分65問・72%）' },
      { key: 'gcp-essentials', label: 'GCP エッセンシャル: Digital Leader（50問 / 90分60問・70%）' },
      { key: 'gcp-ace', label: 'GCP ACE: Associate Cloud Engineer（50問 / 120分50問・70%）' },
      { key: 'gcp-pca', label: 'GCP PCA: Professional Cloud Architect（50問 / 120分50問・70%）' },
      { key: 'fe-basic-info', label: '基本情報技術者試験（FE）（50問 / 90分60問・60%）' },
      { key: 'it-passport', label: 'ITパスポート試験（IP）（50問 / 120分100問・60%）' },
      { key: 'fp-3kyu', label: 'FP3級: ファイナンシャル・プランニング技能検定 学科（50問 / 90分60問・60%）' },
      { key: 'fp-2kyu', label: 'FP2級: ファイナンシャル・プランニング技能検定 学科（50問 / 120分60問・60%）' },
      { key: 'cloud-basics-xml', label: '3大クラウド基礎比較（XMLサンプル・3問）' },
    ];
  }

  dom.sampleSelect.textContent = '';
  state.samples.forEach((sample) => {
    const opt = document.createElement('option');
    opt.value = sample.key;
    opt.textContent = sample.label;
    dom.sampleSelect.appendChild(opt);
  });
}

/**
 * Loads bookshelf from API.
 * Per SPEC 2.1: If stored quiz count is 0 on startup, auto-loads the bundled demo quiz set.
 */
async function loadBookshelf({ autoLoadDemoIfEmpty = true } = {}) {
  try {
    const listData = await apiFetch('/api/quiz-sets');
    state.storageKind = listData.storage || 'api';
    dom.storageBadge.textContent = `Storage: ${state.storageKind}`;

    if (listData.items.length === 0) {
      saveLocalCache([]);
      if (autoLoadDemoIfEmpty) {
        const demoData = await apiFetch('/api/demo');
        state.books = [demoData.item];
        state.isDemoMode = true;
        showBanner(
          'データベースが0件（クリーン状態）のため、リポジトリ内のデモ用クイズセットを自動ロードしました。右上の「問題集を追加」から5資格50問セットも読み込めます。',
          'info',
        );
      } else {
        state.books = [];
        state.isDemoMode = false;
      }
    } else {
      state.books = listData.items;
      state.isDemoMode = false;
      saveLocalCache(listData.items);
    }
  } catch (err) {
    const cached = loadLocalCache();
    state.books = cached;
    state.isDemoMode = false;
    dom.storageBadge.textContent = 'Offline Cache';
    showBanner(
      cached.length > 0
        ? `オフラインまたはAPI未接続のため、ローカルキャッシュ（${cached.length}件）を表示しています。`
        : `APIに接続できませんでした: ${err.message}`,
      'error',
    );
  }

  renderBookshelf();
}

function renderBookshelf() {
  dom.bookshelfGrid.textContent = '';

  if (state.books.length === 0) {
    dom.bookshelfSummary.textContent = '現在ストレージには問題セットが登録されていません（0件）。';
    const empty = el('div', 'empty-shelf');
    empty.appendChild(el('h3', '', '本棚は空（0件）です'));
    empty.appendChild(
      el(
        'p',
        '',
        'QRコードや公式シラバス50問セットから問題集を読み込むか、デモ問題集を再ロードできます。',
      ),
    );
    const actions = el('div', 'empty-shelf-actions');
    const qrBtn = el('button', 'btn btn-primary', '問題集を追加 / QR読込');
    qrBtn.type = 'button';
    qrBtn.addEventListener('click', openQrModal);

    const demoBtn = el('button', 'btn btn-secondary', 'デモ問題集を自動ロード');
    demoBtn.type = 'button';
    demoBtn.addEventListener('click', () => loadBookshelf({ autoLoadDemoIfEmpty: true }));

    actions.append(qrBtn, demoBtn);
    empty.appendChild(actions);
    dom.bookshelfGrid.appendChild(empty);
    return;
  }

  dom.bookshelfSummary.textContent = state.isDemoMode
    ? 'デモモード表示中（DBは0件のままクリーン）。問題集を追加すると実データ運用へ切り替わります。'
    : `${state.books.length} 冊の問題集が本棚に登録されています。`;

  state.books.forEach((book, idx) => {
    const profile = resolveExamProfile(book);
    const bench = computeExamBenchmarks(profile);

    const card = el('article', 'book-card');
    card.setAttribute('role', 'listitem');

    const spine = el('div', 'book-spine');
    spine.style.background = SPINE_COLORS[idx % SPINE_COLORS.length];
    card.appendChild(spine);

    const body = el('div', 'book-body');

    const badges = el('div', 'book-badges');
    badges.appendChild(el('span', 'book-category', book.category || 'General'));
    badges.appendChild(el('span', 'tag', String(book.format || 'yaml').toUpperCase()));
    if (book.sourceType === 'demo') {
      badges.appendChild(el('span', 'tag tag-demo', 'AUTO DEMO'));
    } else if (book.sourceType === 'official-syllabus') {
      badges.appendChild(el('span', 'tag', '公式シラバス'));
    } else if (book.sourceType === 'sample-qr') {
      badges.appendChild(el('span', 'tag', 'SAMPLE XML'));
    } else {
      badges.appendChild(el('span', 'tag', 'GITHUB QR'));
    }
    if (profile.style === 'memorization') {
      badges.appendChild(el('span', 'tag tag-memorization', '覚え問題・慣れ重視'));
    }
    body.appendChild(badges);

    body.appendChild(el('h3', 'book-title', book.title));
    body.appendChild(el('p', 'book-description', book.description || '説明はありません。'));

    const examBar = el('div', 'book-exam-bar');
    examBar.appendChild(
      el(
        'span',
        'mono-text',
        `実試験: ${bench.examDurationMinutes}分/${bench.examQuestionCount}問 (${bench.examSecondsPerQuestion}秒/問)`,
      ),
    );
    examBar.appendChild(
      el(
        'span',
        'mono-text',
        `合格${bench.passingAccuracyPercent}% ・ 3分基準 ${bench.minQuestionsForPace}問`,
      ),
    );
    body.appendChild(examBar);

    const meta = el('div', 'book-meta');
    meta.appendChild(el('span', '', `収録 ${book.questions.length} 問`));
    meta.appendChild(el('span', 'mono-text', `v${book.version || '1.0'}`));
    body.appendChild(meta);

    const actions = el('div', 'book-actions');
    const attackBtn = el('button', 'btn btn-primary btn-sm', '3分タイムアタック');
    attackBtn.type = 'button';
    attackBtn.id = `start-attack-${book.id}`;
    attackBtn.addEventListener('click', () => startQuiz(book, 'time-attack'));
    actions.appendChild(attackBtn);

    const playBtn = el('button', 'btn btn-secondary btn-sm', '通常練習');
    playBtn.type = 'button';
    playBtn.id = `start-quiz-${book.id}`;
    playBtn.addEventListener('click', () => startQuiz(book, 'normal'));
    actions.appendChild(playBtn);

    if (book.sourceType !== 'demo') {
      const delBtn = el('button', 'btn btn-ghost btn-sm', '削除');
      delBtn.type = 'button';
      delBtn.id = `delete-quiz-${book.id}`;
      delBtn.addEventListener('click', () => openDeleteModal(book));
      actions.appendChild(delBtn);
    }

    body.appendChild(actions);
    card.appendChild(body);
    dom.bookshelfGrid.appendChild(card);
  });
}

/* --- Quiz Gameplay, 3-Minute Time Attack & Scoring --- */

function startQuiz(book, mode = 'normal') {
  stopAttackTimer();

  state.activeQuiz = book;
  state.playMode = mode;
  state.activeQuestions =
    mode === 'time-attack' ? shuffleQuestions(book.questions) : [...book.questions];
  state.currentIndex = 0;
  state.answered = false;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.history = [];

  dom.quizSetCategory.textContent = book.category || 'General';
  dom.quizSetTitle.textContent = book.title;
  dom.quizModeBadge.textContent = mode === 'time-attack' ? '3分タイムアタック' : '通常練習';

  if (mode === 'time-attack') {
    const profile = resolveExamProfile(book);
    const bench = computeExamBenchmarks(profile);
    state.attackStartedAtMs = Date.now();
    state.attackRemainingSeconds = TIME_ATTACK_SECONDS;
    dom.timeAttackHud.classList.remove('hidden');
    dom.finishAttackBtn.disabled = true;
    dom.hudExamRule.textContent = `${bench.examDurationMinutes}分${bench.examQuestionCount}問 ・ 合格${bench.passingAccuracyPercent}%`;
    updateTimeAttackHud();

    state.attackTimerId = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - state.attackStartedAtMs) / 1000);
      state.attackRemainingSeconds = Math.max(0, TIME_ATTACK_SECONDS - elapsedSec);
      updateTimeAttackHud();
      if (state.attackRemainingSeconds <= 0) {
        finishTimeAttack();
      }
    }, 250);
  } else {
    dom.timeAttackHud.classList.add('hidden');
  }

  switchView('quiz');
  renderCurrentQuestion();
}

function updateTimeAttackHud() {
  if (state.playMode !== 'time-attack' || !state.activeQuiz) return;

  const profile = resolveExamProfile(state.activeQuiz);
  const bench = computeExamBenchmarks(profile);
  const rem = state.attackRemainingSeconds;

  dom.hudTimer.textContent = formatClock(rem);
  dom.hudTimer.classList.toggle('warn', rem <= 60 && rem > 30);
  dom.hudTimer.classList.toggle('urgent', rem <= 30);

  const answeredCount = state.history.length;
  dom.hudPaceTarget.textContent = `解答 ${answeredCount}問 / 3分基準 ${bench.minQuestionsForPace}問`;
  dom.finishAttackBtn.disabled = answeredCount === 0;
  dom.quizProgressBar.style.width = `${Math.round((rem / TIME_ATTACK_SECONDS) * 100)}%`;
}

function finishTimeAttack() {
  stopAttackTimer();
  renderResult();
}

function renderCurrentQuestion() {
  const q = state.activeQuestions[state.currentIndex];
  const total = state.activeQuestions.length;

  state.answered = false;
  dom.quizProgressText.textContent =
    state.playMode === 'time-attack'
      ? `第 ${state.currentIndex + 1} 問（出題プール ${total}問）`
      : `Q ${state.currentIndex + 1} / ${total}`;

  if (state.playMode !== 'time-attack') {
    dom.quizProgressBar.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;
  } else {
    updateTimeAttackHud();
  }

  dom.quizScoreLive.textContent = `スコア: ${state.score}`;
  dom.questionPrompt.textContent = q.prompt;

  dom.feedbackBox.classList.add('hidden');
  dom.nextQuestionBtn.classList.add('hidden');
  dom.choicesContainer.textContent = '';

  q.choices.forEach((choiceText, idx) => {
    const btn = el('button', 'choice-btn');
    btn.type = 'button';
    btn.dataset.index = String(idx);
    btn.appendChild(el('span', 'choice-index', String(idx + 1)));
    btn.appendChild(el('span', '', choiceText));
    btn.addEventListener('click', () => selectAnswer(idx));
    dom.choicesContainer.appendChild(btn);
  });
}

function selectAnswer(selectedIdx) {
  if (state.answered || !state.activeQuiz) return;
  state.answered = true;

  const q = state.activeQuestions[state.currentIndex];
  const isCorrect = selectedIdx === q.answerIndex;

  if (isCorrect) {
    state.score += 1;
    state.streak += 1;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
  } else {
    state.streak = 0;
  }

  state.history.push({
    question: q,
    selectedIdx,
    isCorrect,
  });

  dom.quizScoreLive.textContent = `スコア: ${state.score}`;
  if (state.playMode === 'time-attack') {
    updateTimeAttackHud();
  }

  const buttons = dom.choicesContainer.querySelectorAll('.choice-btn');
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.answerIndex) {
      btn.classList.add('is-correct');
    } else if (idx === selectedIdx && !isCorrect) {
      btn.classList.add('is-wrong');
    }
  });

  dom.feedbackBox.className = `feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
  dom.feedbackVerdict.textContent = isCorrect
    ? '正解！'
    : `不正解 — 正解は「${q.choices[q.answerIndex]}」です。`;
  dom.feedbackExplanation.textContent = q.explanation || '';

  const isLast = state.currentIndex === state.activeQuestions.length - 1;
  dom.nextQuestionBtn.textContent = isLast ? '結果を見る →' : '次の問題へ →';
  dom.nextQuestionBtn.classList.remove('hidden');
}

function advanceQuiz() {
  if (!state.activeQuiz || !state.answered) return;
  if (state.currentIndex + 1 < state.activeQuestions.length) {
    state.currentIndex += 1;
    renderCurrentQuestion();
  } else {
    renderResult();
  }
}

function renderResult() {
  stopAttackTimer();

  const answeredCount = state.history.length;
  const accuracy = answeredCount > 0 ? Math.round((state.score / answeredCount) * 100) : 0;

  dom.resultBookTitle.textContent = state.activeQuiz.title;
  dom.resultScore.textContent = `${state.score} / ${answeredCount}`;
  dom.resultAccuracy.textContent = `${accuracy}%`;

  if (state.playMode === 'time-attack') {
    const elapsedSeconds = Math.max(
      1,
      Math.min(
        TIME_ATTACK_SECONDS,
        Math.round((Date.now() - state.attackStartedAtMs) / 1000) || 1,
      ),
    );
    const profile = resolveExamProfile(state.activeQuiz);
    const judge = evaluateTimeAttack({
      examProfile: profile,
      answeredCount,
      correctCount: state.score,
      elapsedSeconds,
    });

    dom.resultEyebrow.textContent = '3-MINUTE TIME ATTACK JUDGE';
    dom.judgePanel.className = `judge-panel verdict-${judge.overallVerdict.toLowerCase()}`;
    dom.judgeBadge.textContent = judge.overallVerdict;
    dom.judgeHeadline.textContent = judge.overallLabel;

    dom.judgeAccuracyDetail.textContent = `${judge.accuracyPercent}%（合格ライン ${judge.benchmarks.passingAccuracyPercent}% → ${
      judge.accuracyPassed ? 'クリア' : '未達'
    }）`;

    if (judge.projectedFullExamMinutes !== null) {
      const deltaSign = judge.timeDeltaMinutes > 0 ? '+' : '';
      dom.judgePaceDetail.textContent = `${judge.paceLabel}：実試験換算 ${judge.projectedFullExamMinutes}分 / 制限 ${judge.benchmarks.examDurationMinutes}分（${deltaSign}${judge.timeDeltaMinutes}分・${judge.userSecondsPerQuestion}秒/問）`;
    } else {
      dom.judgePaceDetail.textContent = `${judge.paceLabel}（3分基準: ${judge.benchmarks.minQuestionsForPace}問）`;
    }

    dom.judgeNote.textContent = `${profile.note}（今回の経過時間: ${formatClock(elapsedSeconds)} / 解答数: ${answeredCount}問）`;
    dom.judgeCoaching.textContent = judge.coachingMessage;

    dom.resultThirdLabel.textContent = '平均解答ペース';
    dom.resultStreak.textContent =
      judge.userSecondsPerQuestion !== null ? `${judge.userSecondsPerQuestion}秒 / 問` : '-';
    dom.retryQuizBtn.textContent = 'もう一度 3分タイムアタック';
    dom.switchModeBtn.textContent = '通常練習でじっくり解く';
  } else {
    dom.resultEyebrow.textContent = 'PRACTICE COMPLETED';
    dom.judgePanel.classList.add('hidden');
    dom.resultThirdLabel.textContent = '最大連続正解';
    dom.resultStreak.textContent = `${state.maxStreak} 連続`;
    dom.retryQuizBtn.textContent = 'もう一度挑戦する';
    dom.switchModeBtn.textContent = '3分タイムアタックで実試験判定';
  }

  dom.reviewList.textContent = '';
  if (state.history.length === 0) {
    const emptyItem = el('li', 'review-item');
    emptyItem.appendChild(el('p', 'review-detail', '解答した問題がありませんでした。再挑戦してペースをつかみましょう。'));
    dom.reviewList.appendChild(emptyItem);
  } else {
    state.history.forEach((entry, idx) => {
      const item = el('li', 'review-item');
      const head = el('div', 'review-item-header');
      head.appendChild(el('span', 'mono-text', `Q${idx + 1}`));
      head.appendChild(
        el(
          'span',
          entry.isCorrect ? 'review-badge-ok' : 'review-badge-ng',
          entry.isCorrect ? '正解' : '不正解',
        ),
      );
      item.appendChild(head);
      item.appendChild(el('p', 'review-prompt', entry.question.prompt));

      const detailText = entry.isCorrect
        ? `あなたの回答: ${entry.question.choices[entry.selectedIdx]}`
        : `あなたの回答: ${entry.question.choices[entry.selectedIdx]} ／ 正解: ${
            entry.question.choices[entry.question.answerIndex]
          }`;
      item.appendChild(el('p', 'review-detail', detailText));

      if (entry.question.explanation) {
        item.appendChild(el('p', 'review-detail', `解説: ${entry.question.explanation}`));
      }
      dom.reviewList.appendChild(item);
    });
  }

  switchView('result');
}

/* --- QR Import Modal & Preview --- */

function previewQrUrl(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    dom.qrPreviewBox.classList.add('hidden');
    return;
  }

  try {
    let candidate = trimmed;
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'myapp:' || parsed.protocol === 'portfolio-quiz:') {
      candidate = parsed.searchParams.get('url') || '';
    }
    const target = new URL(candidate);
    if (
      target.protocol === 'https:' &&
      (target.hostname === 'github.com' || target.hostname === 'raw.githubusercontent.com')
    ) {
      let normalized = target.toString();
      if (target.hostname === 'github.com') {
        const segs = target.pathname.split('/').filter(Boolean);
        if (segs.length >= 5 && (segs[2] === 'blob' || segs[2] === 'raw')) {
          normalized = `https://raw.githubusercontent.com/${segs[0]}/${segs[1]}/${segs.slice(3).join('/')}`;
        }
      }
      dom.qrPreviewBox.textContent = `変換後 Raw URL: ${normalized}`;
      dom.qrPreviewBox.classList.remove('hidden');
      return;
    }
  } catch {
    // Ignore partial typing
  }
  dom.qrPreviewBox.classList.add('hidden');
}

function openQrModal() {
  dom.qrErrorText.classList.add('hidden');
  dom.qrPreviewBox.classList.add('hidden');
  dom.qrInput.value = '';
  dom.qrModal.showModal();
  dom.qrInput.focus();
}

function closeQrModal() {
  stopCamera();
  dom.qrModal.close();
}

async function startCamera() {
  if (!('BarcodeDetector' in window)) {
    dom.cameraStage.classList.remove('hidden');
    dom.cameraStatus.textContent =
      'このブラウザは BarcodeDetector API に未対応です。下の入力欄へ QR の URL を貼り付けて読み込めます。';
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    dom.cameraStage.classList.remove('hidden');
    dom.cameraStatus.textContent = 'カメラへのアクセスが利用できません。URL入力欄をご利用ください。';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    });
    state.cameraStream = stream;
    dom.qrVideo.srcObject = stream;
    await dom.qrVideo.play();
    dom.cameraStage.classList.remove('hidden');
    dom.toggleCameraBtn.textContent = 'カメラを停止';
    dom.cameraStatus.textContent = 'QRコードをスキャン中…';

    const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    const scanLoop = async () => {
      if (!state.cameraStream) return;
      try {
        const barcodes = await detector.detect(dom.qrVideo);
        if (barcodes.length > 0 && barcodes[0].rawValue) {
          dom.qrInput.value = barcodes[0].rawValue;
          previewQrUrl(barcodes[0].rawValue);
          dom.cameraStatus.textContent =
            'QRコードを検出しました！内容を確認して「読み込む」を押してください。';
          stopCamera();
          return;
        }
      } catch {
        // Ignore single-frame detection errors
      }
      state.scanFrameId = requestAnimationFrame(scanLoop);
    };
    state.scanFrameId = requestAnimationFrame(scanLoop);
  } catch (err) {
    dom.cameraStage.classList.remove('hidden');
    dom.cameraStatus.textContent = `カメラを起動できませんでした: ${err.message}`;
  }
}

function stopCamera() {
  if (state.scanFrameId) {
    cancelAnimationFrame(state.scanFrameId);
    state.scanFrameId = null;
  }
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((track) => track.stop());
    state.cameraStream = null;
  }
  dom.qrVideo.srcObject = null;
  dom.toggleCameraBtn.textContent = 'カメラを起動';
}

/* --- Explicit Yes/No Delete Modal --- */

function openDeleteModal(book) {
  state.pendingDeleteBook = book;
  dom.deleteMessage.textContent = `「${book.title}」を本棚から削除しますか？`;
  dom.deleteModal.showModal();
  dom.deleteNoBtn.focus();
}

function closeDeleteModal() {
  state.pendingDeleteBook = null;
  dom.deleteModal.close();
}

async function confirmDeleteBook() {
  const target = state.pendingDeleteBook;
  if (!target) return;

  dom.deleteYesBtn.disabled = true;
  try {
    await apiFetch(`/api/quiz-sets/${encodeURIComponent(target.id)}`, { method: 'DELETE' });
    closeDeleteModal();
    await loadBookshelf({ autoLoadDemoIfEmpty: false });
    showBanner(`「${target.title}」を完全に削除しました。`, 'success');
  } catch (err) {
    closeDeleteModal();
    showBanner(`削除に失敗しました: ${err.message}`, 'error');
  } finally {
    dom.deleteYesBtn.disabled = false;
  }
}

/* --- Event Bindings --- */

dom.refreshShelfBtn.addEventListener('click', () => {
  hideBanner();
  loadBookshelf({ autoLoadDemoIfEmpty: true });
});

dom.openQrModalBtn.addEventListener('click', openQrModal);
dom.closeQrModalBtn.addEventListener('click', closeQrModal);
dom.qrCancelBtn.addEventListener('click', closeQrModal);

dom.toggleCameraBtn.addEventListener('click', () => {
  if (state.cameraStream) {
    stopCamera();
  } else {
    startCamera();
  }
});

dom.qrInput.addEventListener('input', (e) => {
  dom.qrErrorText.classList.add('hidden');
  previewQrUrl(e.target.value);
});

dom.qrForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const qrPayload = dom.qrInput.value.trim();
  if (!qrPayload) return;

  dom.qrErrorText.classList.add('hidden');
  dom.qrSubmitBtn.disabled = true;
  dom.qrSubmitBtn.textContent = '検証・読み込み中…';

  try {
    const result = await apiFetch('/api/quiz-sets/import', {
      method: 'POST',
      body: JSON.stringify({ qrPayload }),
    });
    closeQrModal();
    await loadBookshelf({ autoLoadDemoIfEmpty: false });
    showBanner(`「${result.item.title}」を本棚へ追加しました。`, 'success');
  } catch (err) {
    dom.qrErrorText.textContent = err.message;
    dom.qrErrorText.classList.remove('hidden');
  } finally {
    dom.qrSubmitBtn.disabled = false;
    dom.qrSubmitBtn.textContent = 'この問題集を読み込む';
  }
});

dom.importSampleBtn.addEventListener('click', async () => {
  const sampleKey = dom.sampleSelect.value;
  if (!sampleKey) return;
  dom.importSampleBtn.disabled = true;
  dom.qrErrorText.classList.add('hidden');
  try {
    const result = await apiFetch('/api/quiz-sets/import-sample', {
      method: 'POST',
      body: JSON.stringify({ sampleKey }),
    });
    closeQrModal();
    await loadBookshelf({ autoLoadDemoIfEmpty: false });
    showBanner(`「${result.item.title}」を検証して本棚へ追加しました。`, 'success');
  } catch (err) {
    dom.qrErrorText.textContent = err.message;
    dom.qrErrorText.classList.remove('hidden');
  } finally {
    dom.importSampleBtn.disabled = false;
  }
});

dom.deleteNoBtn.addEventListener('click', closeDeleteModal);
dom.deleteYesBtn.addEventListener('click', confirmDeleteBook);

dom.backToShelfBtn.addEventListener('click', () => switchView('bookshelf'));
dom.finishAttackBtn.addEventListener('click', finishTimeAttack);
dom.nextQuestionBtn.addEventListener('click', advanceQuiz);
dom.retryQuizBtn.addEventListener('click', () => startQuiz(state.activeQuiz, state.playMode));
dom.switchModeBtn.addEventListener('click', () =>
  startQuiz(state.activeQuiz, state.playMode === 'time-attack' ? 'normal' : 'time-attack'),
);
dom.resultToShelfBtn.addEventListener('click', () => switchView('bookshelf'));

document.addEventListener('keydown', (e) => {
  if (dom.quizView.classList.contains('hidden')) return;
  if (e.key >= '1' && e.key <= '6') {
    const idx = Number(e.key) - 1;
    const totalChoices = state.activeQuestions[state.currentIndex]?.choices.length || 0;
    if (!state.answered && idx < totalChoices) {
      selectAnswer(idx);
    }
  } else if (e.key === 'Enter' && state.answered) {
    e.preventDefault();
    advanceQuiz();
  }
});

// Boot application
loadSamplesCatalog();
loadBookshelf({ autoLoadDemoIfEmpty: true });
