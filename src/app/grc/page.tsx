import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { ArrowRight, CalendarDays, Gauge, Layers, ShieldCheck, Timer } from "lucide-react";
import { PracticeBuilder } from "@/components/nse/practice-builder";
import { StartExam } from "@/components/nse/start-exam";
import { getPathway } from "@/components/nse/pathway-view";
import { authOptions } from "@/lib/auth";
import { getGrcStats } from "@/lib/grc/stats";
import { GRC_PATHWAY, STUDY_PLAN } from "@/lib/grc/study-plan";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "GRC: Governance, Risk & Compliance practice questions",
  description: "Prepare for professional GRC examinations with 300 original practice questions covering IT governance, enterprise risk management, ISO/IEC 27001:2022, regulatory compliance and data privacy, IT auditing, business continuity and third-party risk.",
  alternates: { canonical: "/grc" },
};

export default async function GrcPage() {
  const [session, pathway] = await Promise.all([getServerSession(authOptions), getPathway("GRC", GRC_PATHWAY)]);
  const userId = session?.user.id;
  const stats = userId && pathway ? await getGrcStats(userId, pathway.id) : null;
  const total = pathway?.modules.reduce((sum, module) => sum + module._count.questions, 0) ?? 0;
  const base = "/grc";
  const studyBase = pathway ? `${base}/${pathway.slug}` : base;
  const domainStats = new Map(stats?.domains.map((domain) => [domain.slug, domain]));
  const nextMonth = STUDY_PLAN.find((month) => !stats?.completedMonths.has(month.module)) ?? STUDY_PLAN[STUDY_PLAN.length - 1];

  return (
    <main className="main-content inner-page nse-page grc-page">
      <section className="nse-hero">
        <div>
          <p className="eyebrow"><ShieldCheck size={14} /> Governance, Risk &amp; Compliance</p>
          <h1>GRC certification preparation</h1>
          <p className="nse-tagline">Six domains, one a month, from fundamentals to advanced scenarios.</p>
          <p>Prepare for professional GRC examinations through comprehensive practice questions covering IT governance, enterprise risk management, information security, regulatory compliance, data privacy, auditing, business continuity and third-party risk management.</p>
          <div className="result-actions">
            {pathway && <Link className="button button-primary" href={`${studyBase}/${STUDY_PLAN[0].module}`}>Start with Domain 1 <ArrowRight size={16} /></Link>}
            <Link className="button button-secondary" href={`${base}/study-plan`}><CalendarDays size={16} /> Six-month study plan</Link>
          </div>
        </div>
        <dl className="nse-hero-stats">
          <div><dt>Practice questions</dt><dd>{total}</dd></div>
          <div><dt>Domains</dt><dd>{pathway?.modules.length ?? 0}</dd></div>
          <div><dt>Difficulty</dt><dd className="grc-stat-text">Beginner to Advanced</dd></div>
          <div><dt>Study plan</dt><dd>6<small> months</small></dd></div>
        </dl>
      </section>

      <p className="nse-independent"><strong>Independent practice resource.</strong> CertMastery&apos;s GRC questions are original and written for practice. They aren&apos;t questions from CISA, CRISC, CISM or any other real examination, and CertMastery isn&apos;t affiliated with or endorsed by ISO, IEC, ISACA, NIST, the IIA, the ODPC or any certification body. Questions are drafted with AI help and awaiting expert review, and laws and standards change, so check the current text before relying on it.</p>

      {!pathway && <div className="empty-state nse-empty"><Layers size={26} /><p>The GRC question bank hasn&apos;t been loaded yet. Run the NSE seed to add it.</p></div>}

      {stats && (
        <section className="nse-dash-strip" aria-labelledby="grc-progress">
          <div><p className="eyebrow">Your progress</p><h2 id="grc-progress">{stats.attempted ? `${stats.attempted} of ${total} questions attempted · ${stats.accuracy}% correct` : "You haven't started yet"}</h2></div>
          <Link className="text-link" href={`${base}/study-plan`}>Next: Month {nextMonth.month}, {nextMonth.title}</Link>
          <Link className="button button-secondary" href={`${base}/dashboard`}><Gauge size={16} /> Open dashboard</Link>
        </section>
      )}

      {pathway && (
        <>
          <section aria-labelledby="grc-start" className="grc-start">
            <div className="nse-section-head"><p className="eyebrow">Practise</p><h2 id="grc-start">Choose how to practise</h2></div>
            <div className="grc-start-grid">
              <article className="nse-card">
                <h3>Practice mode</h3>
                <p>Untimed, with the correct answer and an explanation of every option straight after you answer.</p>
                <PracticeBuilder base={base} pathway={pathway.slug} modules={pathway.modules} signedIn={Boolean(userId)} />
              </article>
              <article className="nse-card">
                <h3><Timer size={18} /> Timed exams</h3>
                <p>Questions are drawn at random and evenly from all six domains, and the order of questions and answers is shuffled. Answers and explanations appear after you submit.</p>
                <div className="nse-exam-option"><h4>{Math.round(pathway.mockQuestions / 2)}-question practice exam</h4><p>{Math.round(pathway.mockMinutes / 2)} minutes.</p><StartExam base={base} pathway={pathway.slug} mode="MOCK" count={Math.round(pathway.mockQuestions / 2)} label="Start practice exam" secondary signedIn={Boolean(userId)} /></div>
                <div className="nse-exam-option"><h4>{pathway.mockQuestions}-question exam</h4><p>{pathway.mockMinutes} minutes, the full paper.</p><StartExam base={base} pathway={pathway.slug} mode="MOCK" label="Start full exam" signedIn={Boolean(userId)} /></div>
                <p className="nse-disclaimer">These formats are CertMastery&apos;s own, not those of any real examination.</p>
              </article>
            </div>
          </section>

          <section aria-labelledby="grc-domains">
            <div className="nse-section-head"><p className="eyebrow">Study by domain</p><h2 id="grc-domains">Six domains</h2></div>
            <ol className="grc-domain-grid">
              {pathway.modules.map((module, index) => {
                const mine = domainStats.get(module.slug);
                return (
                  <li key={module.id}>
                    <Link href={`${studyBase}/${module.slug}`} className="grc-domain-card">
                      <span className="nse-level-badge">Domain {index + 1}</span>
                      <strong>{module.title}</strong>
                      <span className="grc-domain-summary">{module.summary}</span>
                      <span className="lab-card-tags"><span>{module._count.questions} questions</span><span>Month {index + 1}</span>{mine?.answered ? <span>{mine.answered} attempted · {mine.percent}%</span> : null}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="grc-plan">
            <div className="nse-section-head"><p className="eyebrow">Study plan</p><h2 id="grc-plan">Six months, one domain at a time</h2></div>
            <ol className="nse-core-steps">
              {STUDY_PLAN.map((month) => (
                <li key={month.month}>
                  <Link href={`${base}/study-plan#month-${month.month}`}>
                    <span className="nse-level-badge">Month {month.month}</span>
                    <strong>{month.title}</strong>
                    <small>{stats?.completedMonths.has(month.module) ? "Complete" : month.goal}</small>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section className="nse-card" aria-labelledby="grc-frameworks">
            <h2 id="grc-frameworks">Frameworks and laws covered</h2>
            <ul className="nse-plain-list grc-framework-list">{pathway.officialExams.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="nse-disclaimer">Questions separate Kenyan law, which binds organisations it applies to, from the GDPR, which applies to a Kenyan organisation only in the circumstances the GDPR sets out, and from voluntary standards such as ISO/IEC 27001, which an organisation chooses to adopt.</p>
          </section>
        </>
      )}
    </main>
  );
}
