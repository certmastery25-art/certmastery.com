import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { DashboardView } from "@/components/nse/dashboard-view";
import { StartExam } from "@/components/nse/start-exam";
import { authOptions } from "@/lib/auth";
import { getGrcStats } from "@/lib/grc/stats";
import { GRC_PATHWAY } from "@/lib/grc/study-plan";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "GRC dashboard", robots: { index: false, follow: false } };

const MODE_LABELS = { PRACTICE: "Practice", MOCK: "Timed exam", READINESS: "Readiness" } as const;

export default async function GrcDashboardPage() {
  // DashboardView redirects signed-out visitors, so the GRC sections only load for a signed-in student.
  const session = await getServerSession(authOptions);
  const pathway = session?.user.id ? await prisma.nsePathway.findFirst({ where: { slug: GRC_PATHWAY, programme: "GRC", status: "PUBLISHED" }, select: { id: true, slug: true } }) : null;
  const stats = session?.user.id && pathway ? await getGrcStats(session.user.id, pathway.id) : null;

  return (
    <DashboardView programme="GRC">
      {stats && pathway && (
        <>
          <section className="nse-card" aria-labelledby="grc-totals">
            <h2 id="grc-totals">Questions</h2>
            <dl className="nse-hero-stats nse-dash-stats">
              <div><dt>Attempted</dt><dd>{stats.attempted}<small>/{stats.domains.reduce((sum, domain) => sum + domain.total, 0)}</small></dd></div>
              <div><dt>Correct</dt><dd>{stats.correct}</dd></div>
              <div><dt>Incorrect</dt><dd>{stats.incorrect}</dd></div>
              <div><dt>Bookmarked</dt><dd>{stats.bookmarks}</dd></div>
            </dl>
            <p className="nse-disclaimer">Counts use your latest answer to each question, so a question you got wrong and then retried correctly counts as correct.</p>
            <div className="result-actions">
              {stats.incorrect > 0 && <StartExam base="/grc" pathway={pathway.slug} mode="PRACTICE" source="INCORRECT" count={500} label={`Retry ${stats.incorrect} incorrect`} signedIn />}
              {stats.bookmarks > 0 && <StartExam base="/grc" pathway={pathway.slug} mode="PRACTICE" source="BOOKMARKED" count={500} label={`Practise ${stats.bookmarks} bookmarked`} secondary signedIn />}
            </div>
          </section>

          <section className="nse-card" aria-labelledby="grc-difficulty">
            <h2 id="grc-difficulty">Accuracy by difficulty</h2>
            <div className="nse-topic-scores">{stats.difficulty.map((row) => <div key={row.level}><span className="nse-capitalise">{row.level.toLowerCase()}</span><span>{row.percent === null ? "Not attempted" : `${row.percent}% of ${row.answered}`}</span><div className="accuracy-track"><span style={{ width: `${row.percent ?? 0}%` }} /></div></div>)}</div>
          </section>

          <section className="nse-card" aria-labelledby="grc-weak">
            <h2 id="grc-weak">Areas needing improvement</h2>
            {stats.weakTopics.length ? (
              <ul className="nse-plain-list">{stats.weakTopics.slice(0, 8).map((topic) => <li key={`${topic.module}/${topic.title}`}><Link className="text-link" href={`/grc/${pathway.slug}/${topic.module}`}>{topic.title}</Link>: {topic.percent}% of {topic.answered}</li>)}</ul>
            ) : <p>Nothing flagged yet. A topic is flagged when you&apos;ve answered at least three of its questions and are below 70%.</p>}
          </section>

          {stats.attempts.length > 0 && (
            <section className="nse-card" aria-labelledby="grc-history">
              <h2 id="grc-history">Previous attempts</h2>
              <div className="nse-table-wrap" tabIndex={0}><table><thead><tr><th>Type</th><th>Domain</th><th>Score</th><th>Date</th></tr></thead><tbody>{stats.attempts.map((attempt) => <tr key={attempt.id}><td><Link className="text-link" href={`/grc/exam/${attempt.id}`}>{MODE_LABELS[attempt.mode]}</Link></td><td>{attempt.moduleTitle ?? "All domains"}</td><td>{attempt.correctAnswers}/{attempt.totalQuestions}{attempt.totalQuestions ? ` (${Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100)}%)` : ""}</td><td>{attempt.submittedAt?.toLocaleDateString("en-GB", { timeZone: "UTC" })}</td></tr>)}</tbody></table></div>
            </section>
          )}
        </>
      )}
    </DashboardView>
  );
}
