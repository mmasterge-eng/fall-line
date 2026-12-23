/* Fall Line: interface and saved state. Study logic lives in logic.js. */
(function () {
  const { APP_VERSION, INTERVALS, todayISO, daysBetween, gradeCard, isDue, buildSession, readiness,
    buildPlan, currentWeek, weakestModules, shuffle, parseSource, addDays } = window.Logic;
  const C = window.CONTENT;
  const STORE_KEY = "fallline.v1";
  const SESSION_CARDS = { newLimit: 10, maxCards: 25 };
  const MODULE_QUIZ_SIZE = 10;
  const TEST_SIZE = 25;
  const SECONDS_PER_TEST_QUESTION = 72;
  const DEFAULT_L2_DATE = "2027-02-01";

  const main = document.getElementById("main");
  const tabs = document.getElementById("tabs");
  let storageOK = true;

  function freshState() {
    return {
      level: "L2",
      plans: { L2: { date: DEFAULT_L2_DATE, start: todayISO(), estimate: true } },
      cards: {}, answers: {}, checked: {}, hours: [], ticks: {}, tests: [],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? { ...freshState(), ...JSON.parse(raw) } : freshState();
    } catch (e) {
      storageOK = false;
      return freshState();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      storageOK = true;
    } catch (e) {
      storageOK = false;
    }
  }

  /* In-progress study sessions; not saved. */
  const S = { deck: null, quiz: null, scenario: null, cardModule: "all", lib: { source: "verify", type: "all", term: "" } };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const level = () => C.levels[state.level];
  const moduleName = (id) => (level().modules.find((m) => m.id === id) || { name: id }).name;
  const inLevel = (list, moduleId) => list.filter((x) => x.level === state.level && (!moduleId || moduleId === "all" || x.module === moduleId));
  const cardsFor = (m) => inLevel(C.cards, m);
  const questionsFor = (m) => inLevel(C.questions, m);
  const scenariosFor = (m) => inLevel(C.scenarios, m);
  const plan = () => (state.plans && state.plans[state.level]) || null;
  const formatDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const formatLong = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric", year: "numeric" });

  function sign(kind) {
    return `<span class="sign sign-${kind}" aria-hidden="true"></span>`;
  }

  function badge(item) {
    const s = parseSource(item.src);
    if (s.type === "guide") return `<span class="badge guide">From the guide · p. ${s.pages}</span>`;
    if (state.checked[item.id]) return `<span class="badge checked">Checked · ${esc(s.ref)}</span>`;
    return `<span class="badge verify">Verify · ${esc(s.ref)}</span>`;
  }

  function moduleScore(id) {
    return readiness(cardsFor(id), [...questionsFor(id), ...scenariosFor(id)], state.cards, state.answers);
  }

  function scores() {
    const out = {};
    level().modules.forEach((m) => { out[m.id] = moduleScore(m.id); });
    return out;
  }

  function weeks() {
    const p = plan();
    return p ? buildPlan(p.start, p.date, level().modules.map((m) => m.id)) : [];
  }

  function focusModules() {
    const week = currentWeek(weeks(), todayISO());
    if (week && week.phase === "learn") return week.focus;
    return weakestModules(scores(), 2);
  }

  function hoursTotal() {
    return state.hours.filter((h) => h.level === state.level).reduce((t, h) => t + h.hours, 0);
  }

  function nextPractice() {
    return (C.practice[state.level] || []).find((_, i) => !state.ticks[`practice-${state.level}-${i}`]);
  }

  /* ---------- Home ---------- */
  function renderHome() {
    const today = todayISO();
    const p = plan();
    const due = cardsFor().filter((c) => isDue(state.cards[c.id], today)).length;
    const fresh = cardsFor().filter((c) => !state.cards[c.id]).length;
    const sc = scores();
    const vals = Object.values(sc).filter((v) => v !== null);
    const overall = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    const focus = focusModules();
    const practice = nextPractice();
    const days = p ? daysBetween(today, p.date) : null;
    let countdown;
    if (p && days > 0) {
      countdown = `<p class="count"><b>${days}</b> day${days === 1 ? "" : "s"}</p>
        <p class="count-sub">until your ${esc(level().name)} test · ${formatDate(p.date)}${p.estimate ? ' <a href="#/plan">estimated date, set yours</a>' : ""}</p>`;
    } else if (p && days === 0) {
      countdown = `<p class="count"><b>Today</b></p><p class="count-sub">Your ${esc(level().name)} test day. Ski well.</p>`;
    } else if (p) {
      countdown = `<p class="count"><b>Done?</b></p><p class="count-sub"><a href="#/plan">Your test date has passed. Set a new one.</a></p>`;
    } else {
      countdown = `<p class="count"><b>No date</b></p><p class="count-sub"><a href="#/plan">Add a test date to get a weekly plan.</a></p>`;
    }

    main.innerHTML = `
      <header class="top">
        <div class="brand"><span class="wordmark">Fall Line</span><span class="ver">v${APP_VERSION}</span></div>
        <a class="gear" href="#/settings" aria-label="Settings">Settings</a>
      </header>
      <nav class="levels" aria-label="Certificate level">
        ${Object.entries(C.levels).map(([id, l]) => `
          <button class="level ${id === state.level ? "on" : ""}" data-act="level" data-id="${id}" aria-pressed="${id === state.level}">
            ${sign(l.sign)}<span>${id === "AT" ? "Trainer" : l.name}</span>
          </button>`).join("")}
      </nav>
      <section class="hero">
        ${countdown}
        <svg class="ridge" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 L0 42 L58 18 L96 36 L150 6 L214 40 L262 22 L318 44 L368 20 L400 34 L400 60 Z"/></svg>
      </section>
      ${storageOK ? "" : `<p class="warn">This browser isn’t saving progress. Leave private browsing mode to keep it.</p>`}
      <h2>Today</h2>
      <div class="list">
        <a class="row" href="#/cards"><span class="row-main"><b>${due ? `${due} card${due === 1 ? "" : "s"} due` : fresh ? "Start new flashcards" : "No cards due"}</b><small>${fresh} not yet seen</small></span><span class="go">›</span></a>
        ${focus.length ? `<a class="row" href="#/quiz"><span class="row-main"><b>Focus: ${focus.map((m) => esc(moduleName(m))).join(" + ")}</b><small>Take a ${MODULE_QUIZ_SIZE}-question quiz</small></span><span class="go">›</span></a>` : ""}
        ${practice ? `<a class="row" href="#/plan"><span class="row-main"><b>On snow next</b><small>${esc(practice[0])}</small></span><span class="go">›</span></a>` : ""}
      </div>
      <h2>Readiness <span class="h-num">${overall}%</span></h2>
      <div class="bars">
        ${level().modules.map((m) => {
          const v = sc[m.id];
          return `<div class="bar-row"><div class="bar-label"><span>${esc(m.name)}</span><span class="num">${v ? `${v}%` : "Not started"}</span></div><div class="bar"><i style="width:${v || 0}%"></i></div></div>`;
        }).join("")}
      </div>
      <p class="note">Readiness reflects this app only: flashcards learned and your latest quiz answers. On-snow skills are assessed on snow.</p>`;
  }

  /* ---------- Flashcards ---------- */
  function renderCards() {
    if (S.deck) return renderDeck();
    const today = todayISO();
    const mods = [{ id: "all", short: "All" }, ...level().modules];
    const list = cardsFor(S.cardModule);
    const due = list.filter((c) => isDue(state.cards[c.id], today)).length;
    const fresh = list.filter((c) => !state.cards[c.id]).length;
    const size = buildSession(list, state.cards, today, SESSION_CARDS).length;
    main.innerHTML = `
      <h1>Flashcards</h1>
      <p class="lead">${esc(level().name)} · cards you miss come back sooner.</p>
      <div class="chips">${mods.map((m) => `<button class="chip ${S.cardModule === m.id ? "on" : ""}" data-act="card-module" data-id="${m.id}">${esc(m.short)}</button>`).join("")}</div>
      <div class="stats">
        <div><b>${due}</b><small>Due now</small></div>
        <div><b>${fresh}</b><small>Unseen</small></div>
        <div><b>${list.length}</b><small>Total</small></div>
      </div>
      <button class="primary" data-act="deck-start" ${size ? "" : "disabled"}>${size ? `Study ${size} card${size === 1 ? "" : "s"}` : "All caught up"}</button>
      <a class="ghost" href="#/library">Browse everything and “Verify” items</a>`;
  }

  function renderDeck() {
    const d = S.deck;
    if (!d.queue.length) {
      main.innerHTML = `<h1>Session done</h1><p class="lead">You went through ${d.done} review${d.done === 1 ? "" : "s"}.</p>
        <button class="primary" data-act="deck-exit">Back to flashcards</button>`;
      return;
    }
    const card = d.queue[0];
    const today = todayISO();
    const next = (g) => {
      const days = INTERVALS[gradeCard(state.cards[card.id], g, today).box];
      return days === 0 ? "today" : days === 1 ? "1 day" : `${days} days`;
    };
    main.innerHTML = `
      <div class="session-top"><button class="link" data-act="deck-exit">Exit</button><span class="num">${d.queue.length} left</span></div>
      <article class="flash">
        <small class="eyebrow">${esc(moduleName(card.module))}</small>
        <p class="front">${esc(card.front)}</p>
        ${d.flipped ? `<hr><p class="back">${esc(card.back)}</p>${badge(card)}` : ""}
      </article>
      ${d.flipped ? `<div class="grades">
        <button class="grade again" data-act="grade" data-g="again">Again<small>${next("again")}</small></button>
        <button class="grade good" data-act="grade" data-g="good">Good<small>${next("good")}</small></button>
        <button class="grade easy" data-act="grade" data-g="easy">Easy<small>${next("easy")}</small></button>
      </div>` : `<button class="primary" data-act="flip">Show answer</button>`}`;
  }

  /* ---------- Quizzes ---------- */
  function prepareQuestion(q) {
    const choices = shuffle([q.correct, ...q.wrong]);
    return { ...q, choices, correctIndex: choices.indexOf(q.correct) };
  }

  /* Takes questions from each module in turn so a test stays balanced. */
  function balancedPick(count) {
    const pools = level().modules.map((m) => shuffle(questionsFor(m.id)));
    const out = [];
    while (out.length < count && pools.some((p) => p.length)) {
      pools.forEach((p) => { if (p.length && out.length < count) out.push(p.pop()); });
    }
    return shuffle(out);
  }

  function missedQuestions() {
    return questionsFor().filter((q) => state.answers[q.id] && !state.answers[q.id].last);
  }

  function recordAnswer(id, right) {
    const prev = state.answers[id] || { tries: 0, right: 0 };
    state.answers[id] = { last: right, tries: prev.tries + 1, right: prev.right + (right ? 1 : 0) };
  }

  function startQuiz(mode, title, list) {
    S.quiz = {
      mode, title, items: list.map(prepareQuestion), i: 0, picks: [], done: false,
      deadline: mode === "test" ? Date.now() + list.length * SECONDS_PER_TEST_QUESTION * 1000 : null,
    };
    render();
  }

  function finishQuiz() {
    const z = S.quiz;
    if (!z || z.done) return;
    z.done = true;
    const right = z.items.filter((q, i) => z.picks[i] === q.correctIndex).length;
    z.score = right;
    if (z.mode === "test") {
      z.items.forEach((q, i) => recordAnswer(q.id, z.picks[i] === q.correctIndex));
      state.tests.push({ at: todayISO(), level: state.level, score: right, total: z.items.length });
      z.deadline = null;
    }
    save();
  }

  function renderQuiz() {
    if (S.quiz) return S.quiz.done ? renderQuizResult() : renderQuestion();
    const missed = missedQuestions().length;
    const lastTest = state.tests.filter((t) => t.level === state.level).slice(-1)[0];
    const testCount = Math.min(TEST_SIZE, questionsFor().length);
    main.innerHTML = `
      <h1>Quizzes</h1>
      <p class="lead">${esc(level().name)} · every answer explains why.</p>
      <button class="primary" data-act="quiz-test">Mixed practice test<small>${testCount} questions · ${Math.round((testCount * SECONDS_PER_TEST_QUESTION) / 60)} minutes</small></button>
      ${lastTest ? `<p class="note center">Last test: ${lastTest.score} of ${lastTest.total} on ${formatDate(lastTest.at)}</p>` : ""}
      <p class="note">This checks knowledge. The real assessment format comes from your division, and skiing is assessed on snow.</p>
      <h2>By module</h2>
      <div class="list">
        ${level().modules.filter((m) => questionsFor(m.id).length).map((m) => {
          const qs = questionsFor(m.id);
          const right = qs.filter((q) => state.answers[q.id] && state.answers[q.id].last).length;
          return `<button class="row" data-act="quiz-module" data-id="${m.id}"><span class="row-main"><b>${esc(m.name)}</b><small>${right} of ${qs.length} right so far</small></span><span class="go">›</span></button>`;
        }).join("")}
        ${missed ? `<button class="row" data-act="quiz-missed"><span class="row-main"><b>Retry missed questions</b><small>${missed} to fix</small></span><span class="go">›</span></button>` : ""}
      </div>`;
  }

  function renderQuestion() {
    const z = S.quiz;
    const q = z.items[z.i];
    const picked = z.picks[z.i];
    const answered = picked !== undefined;
    const reveal = z.mode !== "test" && answered;
    const last = z.i === z.items.length - 1;
    main.innerHTML = `
      <div class="session-top"><button class="link" data-act="quiz-exit">Exit</button>
        ${z.deadline ? `<span class="num" id="timer"></span>` : ""}
        <span class="num">${z.i + 1} of ${z.items.length}</span></div>
      <div class="bar thin"><i style="width:${(z.i / z.items.length) * 100}%"></i></div>
      <small class="eyebrow">${esc(moduleName(q.module))}</small>
      <h1 class="q">${esc(q.q)}</h1>
      <div class="choices">
        ${q.choices.map((ch, i) => {
          let cls = "";
          if (reveal && i === q.correctIndex) cls = "right";
          else if (reveal && i === picked) cls = "wrong";
          else if (!reveal && i === picked) cls = "picked";
          return `<button class="choice ${cls}" data-act="pick" data-i="${i}" ${reveal ? "disabled" : ""}>${esc(ch)}</button>`;
        }).join("")}
      </div>
      ${reveal ? `<div class="explain"><b>${picked === q.correctIndex ? "Correct." : "Not quite."}</b> ${esc(q.why)}<div>${badge(q)}</div></div>` : ""}
      ${answered ? `<button class="primary" data-act="quiz-next">${last ? "See results" : "Next question"}</button>` : ""}`;
    updateTimer();
  }

  function renderQuizResult() {
    const z = S.quiz;
    const pct = Math.round((z.score / z.items.length) * 100);
    main.innerHTML = `
      <h1>${z.score} of ${z.items.length}</h1>
      <p class="lead">${pct}% · ${esc(z.title)}</p>
      <button class="primary" data-act="quiz-exit">Done</button>
      <h2>Review</h2>
      <div class="review">
        ${z.items.map((q, i) => {
          const ok = z.picks[i] === q.correctIndex;
          return `<article class="${ok ? "ok" : "no"}"><p class="rq"><span class="mark">${ok ? "Right" : "Missed"}</span>${esc(q.q)}</p>
            <p><b>Answer:</b> ${esc(q.correct)}</p>
            ${!ok && z.picks[i] !== undefined ? `<p><b>You chose:</b> ${esc(q.choices[z.picks[i]])}</p>` : ""}
            <p class="why">${esc(q.why)}</p>${badge(q)}</article>`;
        }).join("")}
      </div>`;
  }

  function updateTimer() {
    const el = document.getElementById("timer");
    const z = S.quiz;
    if (!el || !z || !z.deadline) return;
    const left = Math.max(0, Math.ceil((z.deadline - Date.now()) / 1000));
    el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  }

  setInterval(() => {
    const z = S.quiz;
    if (z && z.deadline && !z.done) {
      if (Date.now() >= z.deadline) {
        finishQuiz();
        if (route() === "quiz") render();
      } else updateTimer();
    }
  }, 1000);

  /* ---------- Teaching scenarios ---------- */
  function renderTeach() {
    if (S.scenario) return renderScenario();
    const list = scenariosFor();
    main.innerHTML = `
      <h1>Teaching scenarios</h1>
      <p class="lead">${esc(level().name)} · ${esc(level().zone)}</p>
      <div class="list">
        ${list.map((s) => {
          const a = state.answers[s.id];
          return `<button class="row" data-act="scenario" data-id="${s.id}"><span class="row-main"><b>${esc(s.title)}</b><small>${esc(s.student)}</small></span><span class="status ${a ? (a.last ? "ok" : "no") : ""}">${a ? (a.last ? "Got it" : "Retry") : "New"}</span></button>`;
        }).join("")}
      </div>`;
  }

  function renderScenario() {
    const v = S.scenario;
    const s = v.item;
    const solved = v.picked !== null && v.options[v.picked].best;
    main.innerHTML = `
      <div class="session-top"><button class="link" data-act="scenario-exit">All scenarios</button></div>
      <small class="eyebrow">${esc(s.student)}</small>
      <h1 class="q">${esc(s.title)}</h1>
      <p class="situation">${esc(s.situation)}</p>
      <h2>What’s your best next move?</h2>
      <div class="choices">
        ${v.options.map((o, i) => {
          const cls = i === v.picked ? (o.best ? "right" : "wrong") : v.tried.includes(i) ? "dim" : "";
          return `<button class="choice ${cls}" data-act="scenario-pick" data-i="${i}" ${solved ? "disabled" : ""}>${esc(o.text)}</button>`;
        }).join("")}
      </div>
      ${v.picked !== null ? `<div class="explain"><b>${solved ? "Strong choice." : "Try another."}</b> ${esc(v.options[v.picked].feedback)}</div>` : ""}
      ${solved ? `<div class="points"><h2>A strong answer includes</h2><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>${badge(s)}</div>
        <button class="primary" data-act="scenario-exit">Back to scenarios</button>` : ""}`;
  }

  /* ---------- Plan ---------- */
  function renderPlan() {
    const today = todayISO();
    const p = plan();
    const list = weeks();
    const sc = scores();
    const now = currentWeek(list, today);
    const weakest = weakestModules(sc, 2);
    const goal = level().hours;
    const total = hoursTotal();
    const entries = state.hours.filter((h) => h.level === state.level).slice().reverse();
    const tick = (key, label, meta) => `
      <label class="tick"><input type="checkbox" data-change="tick" data-key="${key}" ${state.ticks[key] ? "checked" : ""}><span>${esc(label)}${meta ? `<small>${esc(meta)}</small>` : ""}</span></label>`;

    main.innerHTML = `
      <h1>Study plan</h1>
      <p class="lead">${esc(level().name)}${p ? ` · ${formatLong(p.date)}` : ""}</p>
      <label class="field"><span>Test date</span><input type="date" min="${addDays(today, 1)}" value="${p ? p.date : ""}" data-change="date"></label>
      ${p && p.estimate ? `<p class="note">This date is a placeholder inside your January–February window. Replace it with your real date.</p>` : ""}

      ${list.length ? `<h2>Weekly plan</h2><ol class="weeks">
        ${list.map((w) => {
          const f = w.phase === "review" ? weakest : w.focus;
          const past = w.end < today;
          return `<li class="${w === now ? "now" : ""} ${past ? "past" : ""}">
            <div class="wk"><b>Week ${w.number}</b><span class="num">${formatDate(w.start)}–${formatDate(w.end)}</span></div>
            <div>${w.phase === "review" ? "Review: practice test, then " : ""}${f.map((m) => esc(moduleName(m))).join(" + ") || "Mixed review"}</div>
          </li>`;
        }).join("")}
      </ol>` : ""}

      <h2>Training hours</h2>
      <div class="stats single"><div><b>${total}${goal ? ` <span>/ ${goal}</span>` : ""}</b><small>${goal ? "hours logged, against the guide’s general guideline (p. 2). Some people need more or less." : "hours logged. The guide gives no target for this level."}</small></div></div>
      ${goal ? `<div class="bar"><i style="width:${Math.min(100, (total / goal) * 100)}%"></i></div>` : ""}
      <form class="hours" data-form="hours">
        <label class="field"><span>Date</span><input type="date" name="date" max="${today}" value="${today}" required></label>
        <label class="field"><span>Hours</span><input type="number" name="hours" inputmode="decimal" min="0.25" max="24" step="0.25" required></label>
        <label class="field wide"><span>Type</span><select name="kind"><option>Prep clinic</option><option>Home resort training</option><option>On-snow practice</option><option>Online or reading</option></select></label>
        <label class="field wide"><span>Note (optional)</span><input type="text" name="note" maxlength="100"></label>
        <button class="primary wide" type="submit">Log hours</button>
      </form>
      ${entries.length ? `<ul class="log">${entries.slice(0, 15).map((h) => `<li><span><b>${h.hours} h</b> ${esc(h.kind)}<small>${formatDate(h.date)}${h.note ? ` · ${esc(h.note)}` : ""}</small></span><button class="link" data-act="hours-del" data-id="${h.id}" aria-label="Delete entry">Delete</button></li>`).join("")}</ul>` : ""}

      <h2>On-snow practice</h2>
      <div class="ticks">${(C.practice[state.level] || []).map(([label, pg], i) => tick(`practice-${state.level}-${i}`, label, `Guide p. ${pg}`)).join("")}</div>

      <h2>Prep clinics</h2>
      <div class="ticks">${(C.clinics[state.level] || []).map(([name, meta, pg]) => tick(`clinic-${state.level}-${pg}`, name, `${meta} · Guide p. ${pg}`)).join("")}</div>`;
  }

  /* ---------- Library ---------- */
  function libraryItems() {
    const all = [...cardsFor(), ...questionsFor(), ...scenariosFor()];
    const { source, type, term } = S.lib;
    const needle = term.trim().toLowerCase();
    return all.filter((it) => {
      const s = parseSource(it.src).type;
      if (source !== "all" && s !== source) return false;
      if (type !== "all" && it.kind !== type) return false;
      return !needle || itemText(it).toLowerCase().includes(needle);
    });
  }

  function itemText(it) {
    if (it.kind === "card") return `${it.front} ${it.back}`;
    if (it.kind === "question") return `${it.q} ${it.correct} ${it.why}`;
    return `${it.title} ${it.situation} ${it.best[0]}`;
  }

  function renderLibrary() {
    const items = libraryItems();
    const verify = [...cardsFor(), ...questionsFor(), ...scenariosFor()].filter((i) => parseSource(i.src).type === "verify");
    const done = verify.filter((i) => state.checked[i.id]).length;
    const chip = (group, id, label) => `<button class="chip ${S.lib[group] === id ? "on" : ""}" data-act="lib" data-group="${group}" data-id="${id}">${label}</button>`;
    main.innerHTML = `
      <div class="session-top"><a class="link" href="#/cards">Flashcards</a></div>
      <h1>Library</h1>
      <p class="lead">${verify.length ? `${done} of ${verify.length} “Verify” items checked for ${esc(level().name)}.` : `Everything in ${esc(level().name)} comes from the guide.`}</p>
      <p class="note">“Verify” items come from general PSIA knowledge, not the guide. Compare them with the official materials or ask a trainer, then mark them checked.</p>
      <input class="search" type="search" placeholder="Search" aria-label="Search" value="${esc(S.lib.term)}" data-input="lib-term">
      <div class="chips">${chip("source", "verify", "Verify")}${chip("source", "guide", "From guide")}${chip("source", "all", "All sources")}</div>
      <div class="chips">${chip("type", "all", "All types")}${chip("type", "card", "Cards")}${chip("type", "question", "Questions")}${chip("type", "scenario", "Scenarios")}</div>
      <div class="review" id="lib-list">${libraryRows(items)}</div>`;
  }

  function libraryRows(items) {
    if (!items.length) return `<p class="note center">Nothing matches.</p>`;
    return items.map((it) => {
      const isVerify = parseSource(it.src).type === "verify";
      const title = it.kind === "card" ? it.front : it.kind === "question" ? it.q : it.title;
      const body = it.kind === "card" ? it.back : it.kind === "question" ? `${it.correct}. ${it.why}` : `${it.situation} Best move: ${it.best[0]}`;
      return `<article><p class="rq">${esc(title)}</p><p class="prewrap">${esc(body)}</p>
        <div class="meta">${badge(it)}${isVerify ? `<button class="link" data-act="check" data-id="${it.id}">${state.checked[it.id] ? "Undo" : "Mark checked"}</button>` : ""}</div></article>`;
    }).join("");
  }

  /* ---------- Settings ---------- */
  function renderSettings() {
    main.innerHTML = `
      <div class="session-top"><a class="link" href="#/home">Home</a></div>
      <h1>Settings</h1>
      <h2>Add to your phone</h2>
      <p class="prose"><b>iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen.<br><b>Android:</b> open in Chrome, open the menu, then Add to Home screen.<br>Open it once with a connection. After that it works without one.</p>
      <h2>Your progress</h2>
      <p class="prose">Progress stays on this device. Save a backup before switching phones.</p>
      <button class="secondary" data-act="export">Save backup file</button>
      <label class="secondary file">Restore from backup<input type="file" accept="application/json,.json" data-change="import"></label>
      <button class="danger" data-act="reset">Erase all progress</button>
      <h2>About</h2>
      <p class="prose">Fall Line v${APP_VERSION}. An unofficial study aid based on the 26/27 PSIA-RM Alpine Curriculum Guide. Not affiliated with or endorsed by PSIA-AASI. Official materials and your examiners always take priority.</p>`;
  }

  /* ---------- Routing ---------- */
  const VIEWS = { home: renderHome, cards: renderCards, quiz: renderQuiz, teach: renderTeach, plan: renderPlan, library: renderLibrary, settings: renderSettings };
  const TAB_FOR = { library: "cards", settings: "home" };

  function route() {
    const r = location.hash.replace(/^#\//, "");
    return VIEWS[r] ? r : "home";
  }

  function render() {
    const r = route();
    VIEWS[r]();
    const active = TAB_FOR[r] || r;
    tabs.querySelectorAll("a").forEach((a) => {
      const on = a.dataset.tab === active;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  function renderFresh() {
    render();
    window.scrollTo(0, 0);
  }

  /* ---------- Actions ---------- */
  const ACTIONS = {
    level(el) {
      state.level = el.dataset.id;
      S.deck = S.quiz = S.scenario = null;
      S.cardModule = "all";
      save();
      render();
    },
    "card-module"(el) { S.cardModule = el.dataset.id; render(); },
    "deck-start"() {
      const queue = buildSession(cardsFor(S.cardModule), state.cards, todayISO(), SESSION_CARDS);
      S.deck = { queue, flipped: false, done: 0 };
      renderFresh();
    },
    "deck-exit"() { S.deck = null; renderFresh(); },
    flip() { S.deck.flipped = true; render(); },
    grade(el) {
      const d = S.deck;
      const card = d.queue.shift();
      const g = el.dataset.g;
      state.cards[card.id] = gradeCard(state.cards[card.id], g, todayISO());
      if (g === "again") d.queue.push(card);
      d.done += 1;
      d.flipped = false;
      save();
      renderFresh();
    },
    "quiz-test"() { startQuiz("test", "Mixed practice test", balancedPick(TEST_SIZE)); window.scrollTo(0, 0); },
    "quiz-module"(el) {
      startQuiz("module", moduleName(el.dataset.id), shuffle(questionsFor(el.dataset.id)).slice(0, MODULE_QUIZ_SIZE));
      window.scrollTo(0, 0);
    },
    "quiz-missed"() { startQuiz("missed", "Missed questions", shuffle(missedQuestions()).slice(0, MODULE_QUIZ_SIZE)); window.scrollTo(0, 0); },
    "quiz-exit"() {
      const z = S.quiz;
      if (z && z.mode === "test" && !z.done && !confirm("Leave this test? Your answers won’t be counted.")) return;
      S.quiz = null;
      renderFresh();
    },
    pick(el) {
      const z = S.quiz;
      const i = Number(el.dataset.i);
      if (z.mode !== "test") {
        if (z.picks[z.i] !== undefined) return;
        recordAnswer(z.items[z.i].id, i === z.items[z.i].correctIndex);
        save();
      }
      z.picks[z.i] = i;
      render();
    },
    "quiz-next"() {
      const z = S.quiz;
      if (z.i === z.items.length - 1) {
        finishQuiz();
      } else {
        z.i += 1;
      }
      renderFresh();
    },
    scenario(el) {
      const item = C.scenarios.find((s) => s.id === el.dataset.id);
      const options = shuffle([
        { text: item.best[0], feedback: item.best[1], best: true },
        ...item.others.map(([text, feedback]) => ({ text, feedback, best: false })),
      ]);
      S.scenario = { item, options, picked: null, tried: [], recorded: false };
      renderFresh();
    },
    "scenario-pick"(el) {
      const v = S.scenario;
      const i = Number(el.dataset.i);
      v.picked = i;
      if (!v.tried.includes(i)) v.tried.push(i);
      if (!v.recorded) {
        recordAnswer(v.item.id, v.options[i].best);
        v.recorded = true;
        save();
      }
      render();
    },
    "scenario-exit"() { S.scenario = null; renderFresh(); },
    "hours-del"(el) {
      state.hours = state.hours.filter((h) => h.id !== el.dataset.id);
      save();
      render();
    },
    lib(el) { S.lib[el.dataset.group] = el.dataset.id; render(); },
    check(el) {
      if (state.checked[el.dataset.id]) delete state.checked[el.dataset.id];
      else state.checked[el.dataset.id] = true;
      save();
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    },
    export() {
      const blob = new Blob([JSON.stringify({ app: "fall-line", version: APP_VERSION, state }, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fall-line-backup-${todayISO()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    reset() {
      if (!confirm("Erase all progress on this device? This can’t be undone.")) return;
      state = freshState();
      S.deck = S.quiz = S.scenario = null;
      save();
      location.hash = "#/home";
      render();
    },
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el && !el.disabled && ACTIONS[el.dataset.act]) ACTIONS[el.dataset.act](el);
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    const kind = el.dataset.change;
    if (kind === "tick") {
      if (el.checked) state.ticks[el.dataset.key] = true;
      else delete state.ticks[el.dataset.key];
      save();
    } else if (kind === "date" && el.value) {
      state.plans[state.level] = { date: el.value, start: todayISO(), estimate: false };
      save();
      render();
    } else if (kind === "import" && el.files[0]) {
      el.files[0].text().then((text) => {
        const data = JSON.parse(text);
        if (data.app !== "fall-line" || !data.state || !data.state.cards) throw new Error("Not a backup");
        if (!confirm("Replace the progress on this device with this backup?")) return;
        state = { ...freshState(), ...data.state };
        S.deck = S.quiz = S.scenario = null;
        save();
        location.hash = "#/home";
        render();
      }).catch(() => alert("That file isn’t a Fall Line backup."));
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.dataset.input === "lib-term") {
      S.lib.term = e.target.value;
      document.getElementById("lib-list").innerHTML = libraryRows(libraryItems());
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (form.dataset.form !== "hours") return;
    e.preventDefault();
    const f = new FormData(form);
    const hours = Number(f.get("hours"));
    if (!(hours > 0 && hours <= 24)) return;
    state.hours.push({
      id: `h${Date.now()}`, level: state.level, date: f.get("date"), hours,
      kind: f.get("kind"), note: f.get("note").trim(),
    });
    save();
    render();
  });

  window.addEventListener("hashchange", renderFresh);
  document.getElementById("version-title").textContent = `Fall Line v${APP_VERSION}`;
  document.title = `Fall Line v${APP_VERSION}`;
  renderFresh();

  /* ---------- Offline support ---------- */
  if ("serviceWorker" in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register("sw.js").catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return;
      const bar = document.getElementById("update");
      bar.hidden = false;
    });
  }
  document.getElementById("update-btn").addEventListener("click", () => location.reload());
})();
