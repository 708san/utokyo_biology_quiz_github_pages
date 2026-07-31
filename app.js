"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const QUESTIONS = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];
  const STORAGE_KEY = "utokyo-biology-quiz-progress-v3";
  const allowedCertainty = new Set(["確立", "条件依存", "未確定部分あり"]);

  const el = {
    category: document.getElementById("category"),
    certainty: document.getElementById("certainty"),
    priorityOnly: document.getElementById("priorityOnly"),
    newDeck: document.getElementById("newDeck"),
    categoryPill: document.getElementById("categoryPill"),
    priorityMark: document.getElementById("priorityMark"),
    certaintyBadge: document.getElementById("certaintyBadge"),
    questionNumber: document.getElementById("questionNumber"),
    question: document.getElementById("question"),
    answerWrap: document.getElementById("answerWrap"),
    answer: document.getElementById("answer"),
    uncertaintyBox: document.getElementById("uncertaintyBox"),
    uncertaintyText: document.getElementById("uncertaintyText"),
    note: document.getElementById("note"),
    reveal: document.getElementById("reveal"),
    correct: document.getElementById("correct"),
    incorrect: document.getElementById("incorrect"),
    next: document.getElementById("next"),
    answered: document.getElementById("answered"),
    correctCount: document.getElementById("correctCount"),
    incorrectCount: document.getElementById("incorrectCount"),
    accuracy: document.getElementById("accuracy"),
    reset: document.getElementById("reset"),
    deckCount: document.getElementById("deckCount"),
    loadError: document.getElementById("loadError")
  };

  const valid = QUESTIONS.length === 150 && QUESTIONS.every((q, index) =>
    q && q.id === index + 1 && typeof q.question === "string" &&
    typeof q.answer === "string" && allowedCertainty.has(q.certainty)
  );

  if (!valid) {
    el.loadError.hidden = false;
    el.loadError.textContent = `問題データを正しく読み込めませんでした（${QUESTIONS.length}/150問）。ページを再読み込みしてください。`;
    el.question.textContent = "読み込みに失敗しました。";
    return;
  }

  const state = { deck: [], current: null, revealed: false, judged: false, stats: loadStats() };

  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { answered: 0, correct: 0, incorrect: 0 };
    } catch {
      return { answered: 0, correct: 0, incorrect: 0 };
    }
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats)); } catch { /* 保存不可でも続行 */ }
  }

  function shuffle(array) {
    const a = [...array];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function matchingQuestions() {
    const category = el.category.value;
    const certainty = el.certainty.value;
    return QUESTIONS.filter((q) =>
      (category === "すべて" || q.category === category) &&
      (certainty === "すべて" || q.certainty === certainty) &&
      (!el.priorityOnly.checked || q.priority)
    );
  }

  function rebuildDeck(showImmediately = true) {
    state.deck = shuffle(matchingQuestions().map((q) => q.id));
    if (!state.deck.length) {
      window.alert("条件に一致する問題がありません。");
      return;
    }
    if (showImmediately) nextQuestion();
    updateDeckCount();
  }

  function nextQuestion() {
    if (!state.deck.length) state.deck = shuffle(matchingQuestions().map((q) => q.id));
    if (!state.deck.length) return;

    let nextId = state.deck.shift();
    if (state.current && state.deck.length > 0 && nextId === state.current.id) {
      state.deck.push(nextId);
      nextId = state.deck.shift();
    }

    state.current = QUESTIONS[nextId - 1];
    state.revealed = false;
    state.judged = false;
    renderQuestion();
    updateDeckCount();
  }

  function certaintyClass(certainty) {
    if (certainty === "条件依存") return "certainty-conditional";
    if (certainty === "未確定部分あり") return "certainty-uncertain";
    return "certainty-established";
  }

  function renderQuestion() {
    const q = state.current;
    el.categoryPill.textContent = q.category;
    el.priorityMark.classList.toggle("hidden", !q.priority);
    el.certaintyBadge.textContent = q.certainty;
    el.certaintyBadge.className = `certainty-badge ${certaintyClass(q.certainty)}`;
    el.questionNumber.textContent = `No. ${q.id}`;
    el.question.textContent = q.question;
    el.answer.textContent = q.answer;

    el.uncertaintyText.textContent = q.uncertainty_note || "";
    el.uncertaintyBox.classList.toggle("hidden", !q.uncertainty_note);
    el.note.textContent = q.note || "";
    el.note.classList.toggle("hidden", !q.note);

    el.answerWrap.classList.add("hidden");
    el.reveal.disabled = false;
    el.reveal.textContent = "答えを見る";
    el.correct.disabled = true;
    el.incorrect.disabled = true;
  }

  function revealAnswer() {
    if (!state.current) return;
    state.revealed = true;
    el.answerWrap.classList.remove("hidden");
    el.reveal.disabled = true;
    el.reveal.textContent = "表示済み";
    if (!state.judged) {
      el.correct.disabled = false;
      el.incorrect.disabled = false;
    }
  }

  function judge(isCorrect) {
    if (!state.revealed || state.judged) return;
    state.judged = true;
    state.stats.answered += 1;
    if (isCorrect) state.stats.correct += 1;
    else state.stats.incorrect += 1;
    saveStats();
    updateStats();
    el.correct.disabled = true;
    el.incorrect.disabled = true;
  }

  function updateStats() {
    const s = state.stats;
    el.answered.textContent = s.answered;
    el.correctCount.textContent = s.correct;
    el.incorrectCount.textContent = s.incorrect;
    el.accuracy.textContent = s.answered ? `${Math.round((s.correct / s.answered) * 100)}%` : "—";
  }

  function updateDeckCount() {
    const total = matchingQuestions().length;
    el.deckCount.textContent = `対象 ${total}問｜残り ${state.deck.length}問`;
  }

  el.newDeck.addEventListener("click", () => rebuildDeck(true));
  el.reveal.addEventListener("click", revealAnswer);
  el.correct.addEventListener("click", () => judge(true));
  el.incorrect.addEventListener("click", () => judge(false));
  el.next.addEventListener("click", nextQuestion);
  el.reset.addEventListener("click", () => {
    if (!window.confirm("正解数・不正解数の記録をリセットしますか？")) return;
    state.stats = { answered: 0, correct: 0, incorrect: 0 };
    saveStats();
    updateStats();
  });

  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "SELECT" || tag === "INPUT") return;
    if (event.code === "Space") { event.preventDefault(); revealAnswer(); }
    else if (event.key === "1") judge(true);
    else if (event.key === "2") judge(false);
    else if (event.key.toLowerCase() === "n") nextQuestion();
  });

  updateStats();
  rebuildDeck(true);
});
