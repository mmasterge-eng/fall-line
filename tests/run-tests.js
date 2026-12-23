/* Checks study logic and content integrity. Run: node tests/run-tests.js */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const L = require(path.join(root, "js/logic.js"));

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; }
  catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1; }
}

/* Load content the way the page does. */
const sandbox = { window: {} };
sandbox.addCards = (...a) => sandbox.window.addCards(...a);
sandbox.addQuestions = (...a) => sandbox.window.addQuestions(...a);
sandbox.addScenarios = (...a) => sandbox.window.addScenarios(...a);
vm.createContext(sandbox);
["content/levels.js", "content/level2.js", "content/other-levels.js"].forEach((f) => vm.runInContext(read(f), sandbox, { filename: f }));
const C = sandbox.window.CONTENT;
const all = [...C.cards, ...C.questions, ...C.scenarios];

/* Dates */
test("addDays crosses a year", () => assert.strictEqual(L.addDays("2026-12-30", 3), "2027-01-02"));
test("daysBetween ignores DST", () => assert.strictEqual(L.daysBetween("2026-10-31", "2026-11-02"), 2));

/* Spaced repetition */
test("good moves up one box", () => {
  const c = L.gradeCard(undefined, "good", "2026-11-10");
  assert.deepStrictEqual([c.box, c.due], [1, "2026-11-11"]);
});
test("easy moves up two boxes", () => assert.strictEqual(L.gradeCard({ box: 1, seen: 1, lapses: 0 }, "easy", "2026-11-10").box, 3));
test("again resets and stays due today", () => {
  const c = L.gradeCard({ box: 4, seen: 5, lapses: 0 }, "again", "2026-11-10");
  assert.deepStrictEqual([c.box, c.due, c.lapses], [0, "2026-11-10", 1]);
});
test("box is capped", () => assert.strictEqual(L.gradeCard({ box: 5, seen: 9, lapses: 0 }, "easy", "2026-11-10").box, 5));
test("bad grade throws", () => assert.throws(() => L.gradeCard(undefined, "meh", "2026-11-10")));

test("session puts due before new and respects limits", () => {
  const cards = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  const prog = { c: { box: 2, due: "2026-11-09" }, a: { box: 1, due: "2026-11-30" } };
  const s = L.buildSession(cards, prog, "2026-11-10", { newLimit: 1, maxCards: 5 }).map((x) => x.id);
  assert.deepStrictEqual(s, ["c", "b"]);
});

/* Readiness */
test("readiness is 0 with no progress", () => assert.strictEqual(L.readiness([{ id: "a" }], [{ id: "q" }], {}, {}), 0));
test("readiness is 100 when mastered and right", () => assert.strictEqual(L.readiness([{ id: "a" }], [{ id: "q" }], { a: { box: 3 } }, { q: { last: true } }), 100));
test("readiness averages cards and questions", () => assert.strictEqual(L.readiness([{ id: "a" }], [{ id: "q" }], { a: { box: 3 } }, {}), 50));
test("readiness is null with nothing to measure", () => assert.strictEqual(L.readiness([], [], {}, {}), null));

/* Plan */
const mods = ["a", "b", "c", "d", "e", "f"];
test("plan ends on the test date with review weeks last", () => {
  const w = L.buildPlan("2026-11-10", "2027-02-01", mods);
  assert.strictEqual(w[w.length - 1].end, "2027-02-01");
  assert.strictEqual(w[w.length - 1].phase, "review");
  assert.strictEqual(w[w.length - 2].phase, "review");
  assert.strictEqual(w[w.length - 3].phase, "learn");
});
test("short plan still covers every module", () => {
  const w = L.buildPlan("2026-11-10", "2026-11-24", mods);
  assert.deepStrictEqual([...new Set(w.flatMap((x) => x.focus))].sort(), mods);
});
test("one-day plan works", () => assert.strictEqual(L.buildPlan("2026-11-10", "2026-11-11", mods).length, 1));
test("past date gives no plan", () => assert.strictEqual(L.buildPlan("2026-11-10", "2026-11-01", mods).length, 0));
test("currentWeek finds today", () => {
  const w = L.buildPlan("2026-11-10", "2027-02-01", mods);
  assert.strictEqual(L.currentWeek(w, "2026-11-18").number, 2);
});
test("weakestModules skips null and sorts", () => assert.deepStrictEqual(L.weakestModules({ a: 50, b: 10, c: null }, 2), ["b", "a"]));

/* Content */
test("ids are unique", () => assert.strictEqual(new Set(all.map((x) => x.id)).size, all.length));
test("every item uses a real level and module", () => all.forEach((x) => {
  assert.ok(C.levels[x.level], x.id);
  assert.ok(C.levels[x.level].modules.some((m) => m.id === x.module), `${x.id} module ${x.module}`);
}));
test("every source parses and pages exist", () => all.forEach((x) => {
  const s = L.parseSource(x.src);
  if (s.type === "guide") assert.ok(s.first >= 1 && s.last <= 125 && s.first <= s.last, `${x.id} ${x.src}`);
  else assert.ok(s.ref.length > 3, x.id);
}));
test("questions have distinct answers and text", () => C.questions.forEach((q) => {
  assert.ok(q.q && q.correct && q.why, q.id);
  assert.ok(q.wrong.length >= 3, `${q.id} needs 3 wrong answers`);
  assert.strictEqual(new Set([q.correct, ...q.wrong]).size, q.wrong.length + 1, q.id);
}));
test("cards have both sides", () => C.cards.forEach((c) => assert.ok(c.front && c.back, c.id)));
test("scenarios are complete", () => C.scenarios.forEach((s) => {
  assert.ok(s.title && s.student && s.situation && s.best.length === 2, s.id);
  assert.ok(s.others.length >= 2 && s.points.length >= 2, s.id);
  s.others.forEach((o) => assert.strictEqual(o.length, 2, s.id));
}));
test("Level 2 has cards and questions in every module", () => C.levels.L2.modules.forEach((m) => {
  assert.ok(C.cards.some((c) => c.level === "L2" && c.module === m.id), m.id);
  assert.ok(C.questions.some((q) => q.level === "L2" && q.module === m.id), m.id);
}));

/* Release */
test("versions match", () => {
  const sw = /const VERSION = "([^"]+)"/.exec(read("sw.js"))[1];
  const log = /## v([\d.]+)/.exec(read("CHANGELOG.md"))[1];
  assert.deepStrictEqual([sw, log], [L.APP_VERSION, L.APP_VERSION]);
});
test("every cached file exists", () => {
  const list = /const FILES = \[([\s\S]*?)\]/.exec(read("sw.js"))[1].match(/"([^"]+)"/g).map((s) => s.slice(1, -1));
  list.filter((f) => f !== "./").forEach((f) => assert.ok(fs.existsSync(path.join(root, f)), f));
});

const count = (lvl) => [C.cards, C.questions, C.scenarios].map((l) => l.filter((x) => x.level === lvl).length).join(" / ");
console.log(`${passed} tests passed`);
Object.keys(C.levels).forEach((l) => console.log(`${l}: cards / questions / scenarios = ${count(l)}`));
const v = all.filter((x) => x.src.startsWith("v:")).length;
console.log(`Total items: ${all.length}, marked Verify: ${v}`);
