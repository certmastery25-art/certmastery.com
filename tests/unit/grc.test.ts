import assert from "node:assert/strict";
import { test } from "node:test";
import { azurePathways } from "../../prisma/azure/pathways";
import { correctPosition, type GrcItem } from "../../prisma/grc/helpers";
import { grcPathways } from "../../prisma/grc/pathway";
import { governanceQuestions } from "../../prisma/grc/questions/d1-governance";
import { riskQuestions } from "../../prisma/grc/questions/d2-risk";
import { isoQuestions } from "../../prisma/grc/questions/d3-iso27001";
import { complianceQuestions } from "../../prisma/grc/questions/d4-compliance";
import { auditQuestions } from "../../prisma/grc/questions/d5-audit";
import { continuityQuestions } from "../../prisma/grc/questions/d6-continuity";
import { nsePathways, toOptions } from "../../prisma/nse/content";
import { STUDY_PLAN } from "../../src/lib/grc/study-plan";
import { filterBySource, latestOutcomes } from "../../src/lib/nse/selection";

const DOMAINS = [governanceQuestions, riskQuestions, isoQuestions, complianceQuestions, auditQuestions, continuityQuestions];
const ALL: GrcItem[] = DOMAINS.flat();
const [pathway] = grcPathways;
const texts = (item: GrcItem) => [item.ok[0], ...item.no.map(([text]) => text)];
const count = <T,>(items: T[], key: (item: T) => string) => items.reduce<Record<string, number>>((tally, item) => ({ ...tally, [key(item)]: (tally[key(item)] ?? 0) + 1 }), {});

test("the GRC programme is one published pathway of six domains, separate from Fortinet and Azure", () => {
  assert.equal(grcPathways.length, 1);
  assert.equal(pathway.programme, "GRC");
  assert.equal(pathway.status, "PUBLISHED");
  assert.deepEqual(pathway.mock, [100, 120]);
  assert.equal(pathway.target, 300);
  assert.equal(pathway.modules.length, 6);
  const others = new Set([...nsePathways, ...azurePathways].map((item) => item.slug));
  assert.equal(others.has(pathway.slug), false);
  assert.match(pathway.officialSpec ?? "", /isn't affiliated with or endorsed by ISO/);
  assert.match(pathway.officialSpec ?? "", /aren't taken from CISA, CRISC, CISM/);
});

test("there are exactly 300 questions, 50 in each domain, with IDs GRC-001 to GRC-300 in order", () => {
  assert.equal(ALL.length, 300);
  DOMAINS.forEach((domain, index) => {
    assert.equal(domain.length, 50, `domain ${index + 1}`);
    assert.equal(pathway.modules[index].questions.length, 50);
  });
  assert.deepEqual(ALL.map((item) => item.id), Array.from({ length: 300 }, (_, index) => `GRC-${String(index + 1).padStart(3, "0")}`));
});

test("every question is complete: four options, one correct, and every field filled", () => {
  for (const item of ALL) {
    assert.equal(item.no.length, 3, item.id);
    for (const [text, why] of [item.ok, ...item.no]) {
      assert.ok(text.trim().length > 0, `${item.id} option text`);
      assert.ok(why.trim().length > 10, `${item.id} rationale for "${text}"`);
    }
    for (const field of ["topic", "fw", "ref", "p", "e", "lo"] as const) assert.ok(item[field].trim().length > 3, `${item.id} ${field}`);
    assert.ok(item.e.length >= 80, `${item.id} explanation is too short`);
  }
  for (const module of pathway.modules) {
    for (const question of module.questions) {
      const options = toOptions(question);
      assert.equal(options.length, 4, question.id);
      assert.equal(options.filter((option) => option.isCorrect).length, 1, question.id);
      assert.equal(question.type ?? "SINGLE", "SINGLE");
      assert.ok(question.ref && question.lo && question.style && question.id, question.id);
    }
  }
});

test("difficulty is 25% Beginner, 50% Intermediate and 25% Advanced overall and within each domain", () => {
  assert.deepEqual(count(ALL, (item) => item.d), { B: 75, I: 150, A: 75 });
  for (const [index, domain] of DOMAINS.entries()) {
    const tally = count(domain, (item) => item.d);
    assert.equal(tally.I, 25, `domain ${index + 1} intermediate`);
    assert.ok(tally.B >= 12 && tally.B <= 13 && tally.A >= 12 && tally.A <= 13, `domain ${index + 1}: ${JSON.stringify(tally)}`);
  }
});

test("question types are 35% scenario, 30% conceptual, 25% practical and 10% analytical", () => {
  assert.deepEqual(count(ALL, (item) => item.s), { S: 105, C: 90, P: 75, X: 30 });
  for (const domain of DOMAINS) assert.equal(count(domain, (item) => item.s).X, 5);
});

test("each question's topic is one of its domain's topics, and every topic has questions", () => {
  for (const module of pathway.modules) {
    const topics = new Set(module.examObjectives?.map((item) => item.slug));
    assert.equal(topics.size, module.examObjectives?.length, `${module.slug} has duplicate topic slugs`);
    for (const question of module.questions) assert.ok(topics.has(question.obj ?? ""), `${question.id} uses unknown topic ${question.obj}`);
    for (const slug of topics) assert.ok(module.questions.filter((question) => question.obj === slug).length >= 3, `${module.slug}/${slug} has fewer than three questions`);
  }
});

test("there are no duplicate questions, prompts or options", () => {
  const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const prompts = ALL.map((item) => normalise(item.p));
  assert.equal(new Set(prompts).size, prompts.length, "duplicate prompts");
  for (const item of ALL) assert.equal(new Set(texts(item).map(normalise)).size, 4, `${item.id} repeats an option`);
  // Near duplicates: prompts sharing most of their words.
  const words = prompts.map((prompt) => new Set(prompt.split(" ").filter((word) => word.length > 3)));
  for (let a = 0; a < words.length; a += 1) {
    for (let b = a + 1; b < words.length; b += 1) {
      if (Math.min(words[a].size, words[b].size) < 6) continue;
      const shared = [...words[a]].filter((word) => words[b].has(word)).length;
      const similarity = shared / Math.min(words[a].size, words[b].size);
      assert.ok(similarity < 0.85, `${ALL[a].id} and ${ALL[b].id} are near duplicates`);
    }
  }
});

test("answers can't be guessed from length or position", () => {
  const longest = ALL.filter((item) => item.ok[0].length > Math.max(...item.no.map(([text]) => text.length))).length;
  assert.ok(longest / ALL.length < 0.35, `correct answer is longest in ${longest} of 300`);
  assert.ok(longest / ALL.length > 0.1, `correct answer is almost never longest (${longest} of 300), which is a tell too`);
  const positions = count(ALL, (item) => String(correctPosition(item.id)));
  for (const position of ["0", "1", "2", "3"]) assert.equal(positions[position], 75, `position ${position}`);
});

test("explanations and rationales don't refer to option letters, because options are shuffled", () => {
  for (const item of ALL) {
    for (const text of [item.e, item.ok[1], ...item.no.map(([, why]) => why)]) {
      assert.doesNotMatch(text, /\b(option|answer|choice) [A-D]\b/i, item.id);
      assert.doesNotMatch(text, /\b(all|none) of the above\b/i, item.id);
    }
  }
});

test("references use current editions and no ISO/IEC 27001:2013 control numbering", () => {
  for (const item of ALL) {
    // A question may discuss the 2013 edition (for example an expired certificate), but never cite it.
    assert.doesNotMatch(`${item.fw} ${item.ref}`, /27001:2013|27002:2013/, item.id);
    const cited = `${item.fw} ${item.ref} ${item.e} ${item.p}`;
    assert.doesNotMatch(cited, /\bA\.(9|10|11|12|13|14|15|16|17|18)\.\d/, `${item.id} uses 2013 Annex A numbering`);
    assert.doesNotMatch(cited, /\bCSF 1\.1\b/, item.id);
    // 2022 Annex A controls run 5.1–5.37, 6.1–6.8, 7.1–7.14 and 8.1–8.34.
    for (const match of cited.matchAll(/Annex A controls? ((?:\d\.\d+(?:,? (?:and |to )?)?)+)/g)) {
      for (const control of match[1].match(/\d\.\d+/g) ?? []) {
        const [theme, number] = control.split(".").map(Number);
        const max = { 5: 37, 6: 8, 7: 14, 8: 34 }[theme];
        assert.ok(max && number >= 1 && number <= max, `${item.id} cites Annex A ${control}`);
      }
    }
  }
});

test("the Kenya and GDPR questions keep Kenyan law, the GDPR and voluntary standards distinct", () => {
  const privacy = ALL.filter((item) => /GDPR/.test(`${item.p} ${item.ok[0]}`));
  assert.ok(privacy.length >= 5);
  // Correct answers never claim the GDPR applies to every Kenyan organisation.
  for (const item of ALL) assert.doesNotMatch(item.ok[0], /GDPR (always|automatically) applies/i, item.id);
  assert.ok(complianceQuestions.some((item) => /Kenya Data Protection Act, 2019/.test(item.fw) || /Kenya Data Protection Act, 2019/.test(item.ref)));
  assert.ok(ALL.some((item) => /ODPC|Office of the Data Protection Commissioner/.test(`${item.p} ${item.e}`)));
  // Questions don't claim to be from real examinations.
  for (const item of ALL) assert.doesNotMatch(`${item.p} ${item.e}`, /(actual|real|official) (CISA|CRISC|CISM|exam) question/i, item.id);
});

test("the study plan maps months 1 to 6 to the six domains in order", () => {
  assert.deepEqual(STUDY_PLAN.map((month) => month.month), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(STUDY_PLAN.map((month) => month.module), pathway.modules.map((module) => module.slug));
  for (const month of STUDY_PLAN) assert.equal(month.weeks.length, 4);
});

test("practice sources narrow questions to new, incorrect or bookmarked ones from the latest results", () => {
  const at = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute));
  const latest = latestOutcomes([
    { questionId: "a", isCorrect: false, at: at(1) },
    { questionId: "a", isCorrect: true, at: at(2) },
    { questionId: "b", isCorrect: true, at: at(1) },
    { questionId: "b", isCorrect: false, at: at(3) },
    { questionId: "c", isCorrect: null, at: at(4) },
  ]);
  assert.equal(latest.get("a")?.isCorrect, true);
  assert.equal(latest.get("b")?.isCorrect, false);
  assert.equal(latest.has("c"), false);

  const candidates = ["a", "b", "c", "d"].map((id) => ({ id }));
  const history = { seen: new Set(["a", "b"]), incorrect: new Set(["b"]), bookmarked: new Set(["d"]) };
  assert.deepEqual(filterBySource(candidates, "ALL", history).map((item) => item.id), ["a", "b", "c", "d"]);
  assert.deepEqual(filterBySource(candidates, "NEW", history).map((item) => item.id), ["c", "d"]);
  assert.deepEqual(filterBySource(candidates, "INCORRECT", history).map((item) => item.id), ["b"]);
  assert.deepEqual(filterBySource(candidates, "BOOKMARKED", history).map((item) => item.id), ["d"]);
});
