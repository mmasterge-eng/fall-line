/* Pure study logic: dates, spaced repetition, readiness and the weekly plan.
   No DOM access, so tests/run-tests.js can load this file directly in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof self !== "undefined" ? self : this, function () {
  const APP_VERSION = "0.1.0";

  /* Days until a card comes back, by Leitner box. */
  const INTERVALS = [0, 1, 3, 7, 14, 30];
  const MAX_BOX = INTERVALS.length - 1;
  /* A card counts as fully learned once it reaches this box. */
  const MASTERED_BOX = 3;
  const REVIEW_WEEKS = 2;

  function pad(n) { return String(n).padStart(2, "0"); }

  function todayISO(now = new Date()) {
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  function toUTC(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function addDays(iso, days) {
    const d = new Date(toUTC(iso) + days * 86400000);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }

  function daysBetween(fromISO, toISO) {
    return Math.round((toUTC(toISO) - toUTC(fromISO)) / 86400000);
  }

  function gradeCard(card, grade, today) {
    const prev = card || { box: 0, seen: 0, lapses: 0 };
    let box = prev.box;
    let lapses = prev.lapses;
    if (grade === "again") { box = 0; lapses += 1; }
    else if (grade === "good") box = Math.min(MAX_BOX, box + 1);
    else if (grade === "easy") box = Math.min(MAX_BOX, box + 2);
    else throw new Error(`Unknown grade: ${grade}`);
    return { box, seen: prev.seen + 1, lapses, due: addDays(today, INTERVALS[box]) };
  }

  function isDue(progress, today) {
    return Boolean(progress) && progress.due <= today;
  }

  /* Due cards come first (lowest box first), then unseen cards up to newLimit. */
  function buildSession(cards, progress, today, { newLimit = 10, maxCards = 25 } = {}) {
    const due = cards
      .filter((c) => isDue(progress[c.id], today))
      .sort((a, b) => progress[a.id].box - progress[b.id].box);
    const fresh = cards.filter((c) => !progress[c.id]).slice(0, newLimit);
    return due.concat(fresh).slice(0, maxCards);
  }

  /* 0-100, or null when the module has nothing to measure. Half card mastery,
     half "was your latest answer to each question right". */
  function readiness(cards, questions, cardProgress, answerProgress) {
    const parts = [];
    if (cards.length) {
      const sum = cards.reduce((t, c) => {
        const p = cardProgress[c.id];
        return t + (p ? Math.min(p.box, MASTERED_BOX) / MASTERED_BOX : 0);
      }, 0);
      parts.push(sum / cards.length);
    }
    if (questions.length) {
      const right = questions.filter((q) => answerProgress[q.id] && answerProgress[q.id].last).length;
      parts.push(right / questions.length);
    }
    if (!parts.length) return null;
    return Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100);
  }

  /* Learning weeks cycle through the modules in a fixed order, so the schedule
     doesn't reshuffle as scores change. The last weeks are review weeks, which
     aim at whatever is weakest at the time. */
  function buildPlan(startISO, testISO, moduleIds) {
    const totalDays = daysBetween(startISO, testISO);
    if (totalDays <= 0 || !moduleIds.length) return [];
    const weekCount = Math.max(1, Math.ceil(totalDays / 7));
    const reviewWeeks = Math.min(REVIEW_WEEKS, Math.floor(weekCount / 2));
    const learnWeeks = weekCount - reviewWeeks;
    const perWeek = Math.max(1, Math.ceil(moduleIds.length / Math.max(1, learnWeeks)));
    const weeks = [];
    let cursor = 0;
    for (let i = 0; i < weekCount; i++) {
      const start = addDays(startISO, i * 7);
      const lastDay = addDays(start, 6);
      const end = lastDay > testISO ? testISO : lastDay;
      const isReview = i >= learnWeeks;
      const focus = [];
      if (!isReview) {
        for (let k = 0; k < perWeek; k++) {
          focus.push(moduleIds[cursor % moduleIds.length]);
          cursor++;
        }
      }
      weeks.push({ number: i + 1, start, end, phase: isReview ? "review" : "learn", focus });
    }
    return weeks;
  }

  function currentWeek(weeks, today) {
    return weeks.find((w) => today >= w.start && today <= w.end) || null;
  }

  function weakestModules(scores, count) {
    return Object.entries(scores)
      .filter(([, score]) => score !== null)
      .sort((a, b) => a[1] - b[1])
      .slice(0, count)
      .map(([id]) => id);
  }

  function shuffle(list, random = Math.random) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* "p24", "p3-4", or "v:Where to verify". */
  function parseSource(src) {
    if (src.startsWith("v:")) return { type: "verify", ref: src.slice(2) };
    const m = /^p(\d+)(?:-(\d+))?$/.exec(src);
    if (!m) throw new Error(`Bad source: ${src}`);
    return { type: "guide", pages: m[2] ? `${m[1]}–${m[2]}` : m[1], first: Number(m[1]), last: Number(m[2] || m[1]) };
  }

  return {
    APP_VERSION, INTERVALS, MASTERED_BOX, todayISO, addDays, daysBetween,
    gradeCard, isDue, buildSession, readiness, buildPlan, currentWeek,
    weakestModules, shuffle, parseSource,
  };
});
