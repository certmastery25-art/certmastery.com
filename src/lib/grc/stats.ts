import { prisma } from "@/lib/prisma";
import { latestOutcomes } from "@/lib/nse/selection";

const DIFFICULTIES = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

type Tally = { answered: number; correct: number };
const percent = (tally: Tally) => (tally.answered ? Math.round((tally.correct / tally.answered) * 100) : null);

/**
 * A student's GRC statistics, from every answer they've given in the pathway. Counts use each question's latest
 * outcome, so retrying a question replaces the earlier result. userId must come from the session.
 */
export async function getGrcStats(userId: string, pathwayId: string) {
  const [items, attempts, bookmarks, completed, modules] = await Promise.all([
    prisma.nseExamItem.findMany({
      where: { attempt: { userId, pathwayId }, answeredAt: { not: null }, isCorrect: { not: null } },
      orderBy: { answeredAt: "asc" },
      select: { questionId: true, isCorrect: true, answeredAt: true, question: { select: { moduleId: true, difficulty: true, objective: { select: { title: true, module: { select: { slug: true } } } } } } },
    }),
    prisma.nseExamAttempt.findMany({
      where: { userId, pathwayId, submittedAt: { not: null } },
      orderBy: { submittedAt: "desc" },
      take: 50,
      select: { id: true, mode: true, totalQuestions: true, correctAnswers: true, submittedAt: true, moduleId: true },
    }),
    prisma.nseBookmark.count({ where: { userId, question: { module: { pathwayId } } } }),
    prisma.nseModuleProgress.findMany({ where: { userId, module: { pathwayId } }, select: { module: { select: { slug: true } }, completedAt: true } }),
    prisma.nseModule.findMany({ where: { pathwayId, status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, select: { id: true, slug: true, title: true, _count: { select: { questions: { where: { status: "PUBLISHED" } } } } } }),
  ]);

  const latest = latestOutcomes(items.map((item) => ({ questionId: item.questionId, isCorrect: item.isCorrect, at: item.answeredAt! })));
  const byQuestion = new Map(items.map((item) => [item.questionId, item.question]));
  const overall: Tally = { answered: 0, correct: 0 };
  const byDifficulty = new Map<string, Tally>(DIFFICULTIES.map((level) => [level, { answered: 0, correct: 0 }]));
  const byModule = new Map<string, Tally>();
  const byTopic = new Map<string, Tally & { title: string; module: string }>();
  for (const [questionId, { isCorrect }] of latest) {
    const question = byQuestion.get(questionId);
    if (!question) continue;
    const add = (tally: Tally | undefined) => { if (tally) { tally.answered += 1; if (isCorrect) tally.correct += 1; } };
    add(overall);
    add(byDifficulty.get(question.difficulty));
    if (!byModule.has(question.moduleId)) byModule.set(question.moduleId, { answered: 0, correct: 0 });
    add(byModule.get(question.moduleId));
    if (question.objective) {
      const key = `${question.objective.module.slug}/${question.objective.title}`;
      if (!byTopic.has(key)) byTopic.set(key, { answered: 0, correct: 0, title: question.objective.title, module: question.objective.module.slug });
      add(byTopic.get(key));
    }
  }

  return {
    attempted: overall.answered,
    correct: overall.correct,
    incorrect: overall.answered - overall.correct,
    accuracy: percent(overall),
    bookmarks,
    difficulty: DIFFICULTIES.map((level) => ({ level, ...byDifficulty.get(level)!, percent: percent(byDifficulty.get(level)!) })),
    domains: modules.map((module) => {
      const tally = byModule.get(module.id) ?? { answered: 0, correct: 0 };
      return { slug: module.slug, title: module.title, total: module._count.questions, ...tally, percent: percent(tally) };
    }),
    // Topics with at least three answers below 70%, weakest first.
    weakTopics: [...byTopic.values()].filter((topic) => topic.answered >= 3 && percent(topic)! < 70).sort((a, b) => percent(a)! - percent(b)!).map((topic) => ({ ...topic, percent: percent(topic)! })),
    completedMonths: new Map(completed.map((row) => [row.module.slug, row.completedAt])),
    attempts: attempts.map((attempt) => ({ ...attempt, moduleTitle: modules.find((module) => module.id === attempt.moduleId)?.title ?? null })),
  };
}

export type GrcStats = Awaited<ReturnType<typeof getGrcStats>>;
