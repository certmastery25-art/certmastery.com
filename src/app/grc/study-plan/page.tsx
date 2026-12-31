import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MonthToggle } from "@/components/grc/month-toggle";
import { authOptions } from "@/lib/auth";
import { getGrcStats } from "@/lib/grc/stats";
import { GRC_PATHWAY, STUDY_PLAN } from "@/lib/grc/study-plan";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Six-month GRC study plan",
  description: "A six-month GRC study plan: one domain a month, with a weekly focus and practice targets, from GRC fundamentals to business continuity and third-party risk.",
  alternates: { canonical: "/grc/study-plan" },
};

export default async function GrcStudyPlanPage() {
  const session = await getServerSession(authOptions);
  const pathway = await prisma.nsePathway.findFirst({ where: { slug: GRC_PATHWAY, programme: "GRC", status: "PUBLISHED" }, select: { id: true, slug: true } });
  const stats = session?.user.id && pathway ? await getGrcStats(session.user.id, pathway.id) : null;
  const domains = new Map(stats?.domains.map((domain) => [domain.slug, domain]));
  const complete = STUDY_PLAN.filter((month) => stats?.completedMonths.has(month.module)).length;

  return (
    <main className="main-content inner-page nse-page grc-page">
      <Link href="/grc" className="back-link"><ArrowLeft size={15} /> GRC – Governance, Risk &amp; Compliance</Link>
      <div className="page-heading">
        <p className="eyebrow">Study plan</p>
        <h1>Six-month GRC study plan</h1>
        <p>One domain a month, about four to six hours a week. Work through each week&apos;s focus, practise the domain&apos;s questions, review every one you get wrong, and mark the month complete when you reach its target.</p>
      </div>

      {stats ? (
        <section className="nse-dash-strip" aria-label="Study plan progress">
          <div><p className="eyebrow">Your progress</p><h2>{`${complete} of ${STUDY_PLAN.length} months complete`}</h2></div>
          <div className="accuracy-track grc-plan-track"><span style={{ width: `${Math.round((complete / STUDY_PLAN.length) * 100)}%` }} /></div>
        </section>
      ) : <p className="nse-disclaimer"><Link className="text-link" href="/login?callbackUrl=/grc/study-plan">Sign in</Link> to track your progress through the plan.</p>}

      <ol className="grc-plan">
        {STUDY_PLAN.map((month) => {
          const domain = domains.get(month.module);
          return (
            <li key={month.month} id={`month-${month.month}`} className="nse-card">
              <div className="grc-plan-head">
                <div><span className="nse-level-badge">Month {month.month}</span><h2>{month.title}</h2></div>
                {stats && pathway && <MonthToggle pathway={pathway.slug} module={month.module} completed={stats.completedMonths.has(month.module)} />}
              </div>
              <p>{month.goal}</p>
              <ol className="grc-weeks">{month.weeks.map((week, index) => <li key={week}><strong>Week {index + 1}</strong> {week}</li>)}</ol>
              <p><strong>Target:</strong> {month.target}</p>
              {domain && <p className="nse-disclaimer">You&apos;ve attempted {domain.answered} of {domain.total} questions in this domain{domain.percent !== null ? `, ${domain.percent}% correct` : ""}.</p>}
              {pathway && <Link className="text-link" href={`/grc/${pathway.slug}/${month.module}`}>Practise this domain <ArrowRight size={14} /></Link>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
