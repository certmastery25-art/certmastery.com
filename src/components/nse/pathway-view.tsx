import type { NseProgramme } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, FlaskConical } from "lucide-react";
import { PracticeBuilder } from "@/components/nse/practice-builder";
import { StartExam } from "@/components/nse/start-exam";
import { authOptions } from "@/lib/auth";
import { TRACK_LABELS } from "@/lib/nse/progress";
import { PROGRAMMES } from "@/lib/nse/programmes";
import { prisma } from "@/lib/prisma";

export const getPathway = (programme: NseProgramme, slug: string) => prisma.nsePathway.findFirst({
  where: { slug, status: "PUBLISHED", programme },
  include: {
    modules: { where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { questions: { where: { status: "PUBLISHED" } } } } } },
    labs: { where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, select: { slug: true, title: true, difficulty: true, durationMinutes: true } },
    requires: { include: { requiredPathway: { select: { slug: true, title: true, status: true } } } },
  },
});

export async function PathwayView({ programme: key, slug }: { programme: NseProgramme; slug: string }) {
  const programme = PROGRAMMES[key];
  const pathway = await getPathway(key, slug);
  if (!pathway) notFound();
  const session = await getServerSession(authOptions);
  const userId = session?.user.id;
  const [practised, attempts] = userId ? await Promise.all([
    prisma.nseExamItem.findMany({ where: { attempt: { userId }, answeredAt: { not: null }, question: { moduleId: { in: pathway.modules.map((module) => module.id) } } }, distinct: ["questionId"], select: { question: { select: { moduleId: true } } } }),
    prisma.nseExamAttempt.findMany({ where: { userId, pathwayId: pathway.id, submittedAt: { not: null } }, orderBy: { submittedAt: "desc" }, take: 5, select: { id: true, mode: true, correctAnswers: true, totalQuestions: true, submittedAt: true } }),
  ]) : [[], []];
  const done = new Set(practised.map((row) => row.question.moduleId));
  const total = pathway.modules.reduce((sum, module) => sum + module._count.questions, 0);
  const reviewed = pathway.modules.filter((module) => module.lastReviewedAt).length;
  const eyebrow = key === "GRC" ? "Governance, Risk & Compliance" : key === "AZURE" ? `Microsoft Azure · ${pathway.slug.toUpperCase()}` : `NSE ${pathway.level}${pathway.track ? ` · ${TRACK_LABELS[pathway.track]}` : ""}`;
  const shortMock = Math.round(pathway.mockQuestions / 2);

  return (
    <main className={`main-content inner-page nse-page${programme.pageClass ? ` ${programme.pageClass}` : ""}`}>
      <Link href={programme.base} className="back-link"><ArrowLeft size={15} /> {programme.name}</Link>
      <div className="page-heading nse-pathway-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{pathway.title}</h1>
        <p>{pathway.summary}</p>
      </div>

      <div className="nse-pathway-grid">
        <div>
          <section><h2>Overview</h2><p>{pathway.overview}</p></section>
          <section><h2>Learning objectives</h2><ul className="nse-check-list">{pathway.objectives.map((objective) => <li key={objective}><CheckCircle2 size={16} /> {objective}</li>)}</ul></section>
          <section aria-labelledby="modules">
            <h2 id="modules">{programme.domainHeading}</h2>
            <ol className="nse-module-list">
              {pathway.modules.map((module, index) => (
                <li key={module.id}>
                  <span className="lab-card-number">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3><Link href={`${programme.base}/${pathway.slug}/${module.slug}`}>{module.title}</Link></h3>
                    <p>{module.summary}</p>
                    <div className="lab-card-tags"><span>{module._count.questions} questions</span>{module.weightMin && module.weightMax ? <span>{module.weightMin}–{module.weightMax}% of the exam</span> : <span>Weight {module.weight}</span>}{module.productVersion && <span>{module.productVersion}</span>}{done.has(module.id) && <span className="lab-complete-tag"><CheckCircle2 size={13} /> Practised</span>}</div>
                  </div>
                  <ArrowRight size={16} aria-hidden="true" />
                </li>
              ))}
            </ol>
          </section>
          {pathway.labs.length > 0 && (
            <section>
              <h2>Practical labs</h2>
              <ul className="nse-lab-links">{pathway.labs.map((lab) => <li key={lab.slug}><FlaskConical size={15} /><Link className="text-link" href={`${programme.base}/labs/${lab.slug}`}>{lab.title}</Link><span>{lab.difficulty.toLowerCase()} · {lab.durationMinutes} min</span></li>)}</ul>
            </section>
          )}
        </div>

        <aside className="nse-pathway-side">
          <section id="exams" className="nse-card">
            <h2>Practise</h2>
            {programme.studyTools ? (
              <div className="nse-exam-option"><h3>Practice</h3><p>Untimed, with the answer and explanation after each question. Choose a domain, a difficulty, or only the questions you got wrong or bookmarked.</p><PracticeBuilder base={programme.base} pathway={pathway.slug} modules={pathway.modules} signedIn={Boolean(userId)} /></div>
            ) : <div className="nse-exam-option"><h3>Practice</h3><p>Untimed, with the answer and explanation after each question.</p><StartExam base={programme.base} pathway={pathway.slug} mode="PRACTICE" count={10} label="10 questions" signedIn={Boolean(userId)} />{total > 10 && <StartExam base={programme.base} pathway={pathway.slug} mode="PRACTICE" count={25} label="25 questions" secondary signedIn={Boolean(userId)} />}{total > 25 && <StartExam base={programme.base} pathway={pathway.slug} mode="PRACTICE" count={50} label="50 questions" secondary signedIn={Boolean(userId)} />}{total > 50 && <StartExam base={programme.base} pathway={pathway.slug} mode="PRACTICE" count={total} label={`All ${total} questions`} secondary signedIn={Boolean(userId)} />}</div>}
            {programme.studyTools && total > shortMock && <div className="nse-exam-option"><h3>{shortMock}-question practice exam</h3><p>A half-length timed paper: {shortMock} questions in {Math.round(pathway.mockMinutes / 2)} minutes, drawn evenly from every domain. Answers appear only after you submit.</p><StartExam base={programme.base} pathway={pathway.slug} mode="MOCK" count={shortMock} label={`Start ${shortMock}-question exam`} secondary signedIn={Boolean(userId)} /></div>}
            <div className="nse-exam-option"><h3>{programme.studyTools ? `Full ${pathway.mockQuestions}-question mock exam` : "Timed mock exam"}</h3><p>Up to {pathway.mockQuestions} questions at the pace of {pathway.mockMinutes} minutes for a full paper. Answers appear only after you submit. Time is scaled to the questions available.</p><StartExam base={programme.base} pathway={pathway.slug} mode="MOCK" label="Start mock" secondary signedIn={Boolean(userId)} /></div>
            <div className="nse-exam-option"><h3>Readiness assessment</h3><p>Untimed, across the whole syllabus. It identifies your weak topics.</p><StartExam base={programme.base} pathway={pathway.slug} mode="READINESS" label="Assess readiness" secondary signedIn={Boolean(userId)} /></div>
            <p className="nse-disclaimer">{programme.ownSettingsNote}</p>
          </section>

          <section className="nse-card">
            <h2>{programme.officialHeading}</h2>
            <ul className="nse-plain-list">{pathway.officialExams.map((exam) => <li key={exam}>{exam}</li>)}</ul>
            {pathway.officialSpec ? <p>{pathway.officialSpec}</p> : <p className="nse-flagged-note">We couldn&apos;t verify the duration, question count or pass mark from {programme.vendor}&apos;s public pages, so none are shown. Check the official page.</p>}
            {programme.officialLinkLabel && <a className="text-link" href={pathway.officialUrl} target="_blank" rel="noreferrer">{programme.officialLinkLabel} <ExternalLink size={13} /></a>}
            <h3>Prerequisites</h3>
            {pathway.requires.length > 0 && <ul className="nse-plain-list">{pathway.requires.map((item) => <li key={item.requiredPathwayId}><strong>{item.kind === "REQUIRED" ? "Required" : "Recommended first"}:</strong> {item.requiredPathway.status === "PUBLISHED" ? <Link className="text-link" href={`${programme.base}/${item.requiredPathway.slug}`}>{item.requiredPathway.title}</Link> : item.requiredPathway.title}{item.note ? `. ${item.note}` : ""}</li>)}</ul>}
            <ul className="nse-plain-list">{pathway.prerequisites.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="nse-card">
            <h2>Content status</h2>
            <p><strong>{total}</strong> original questions so far. Initial target: {pathway.questionTarget}.</p>
            <p>{reviewed === pathway.modules.length && reviewed > 0 ? "All modules have been expert reviewed." : `${pathway.modules.length - reviewed} of ${pathway.modules.length} ${programme.domainWord} are awaiting expert review.`}</p>
            {pathway.skillsAsOf && <p>Follows {programme.vendor}&apos;s skills measured as of {pathway.skillsAsOf.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</p>}
            {pathway.sourcesCheckedAt && <p>Programme details last checked against {programme.sourcesChecked} on {pathway.sourcesCheckedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</p>}
          </section>

          {attempts.length > 0 && (
            <section className="nse-card">
              <h2>Recent results</h2>
              <ul className="nse-plain-list">{attempts.map((attempt) => <li key={attempt.id}><Link className="text-link" href={`${programme.base}/exam/${attempt.id}`}>{attempt.mode.toLowerCase()}: {attempt.totalQuestions ? Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100) : 0}%</Link></li>)}</ul>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
