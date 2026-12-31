import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cloud, FlaskConical, Network, Scale, ShieldCheck } from "lucide-react";
import { certificationIcon } from "@/lib/cert-icons";
import { listPublishedPathways, pathwayQuestionCount } from "@/lib/nse/progress";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certifications" };

export default async function CertificationsPage() {
  const [certifications, pathways, azure, grc] = await Promise.all([
    prisma.certification.findMany({ orderBy: { name: "asc" }, include: { domains: { orderBy: { sortOrder: "asc" }, include: { _count: { select: { questions: true } } } } } }),
    listPublishedPathways(),
    listPublishedPathways("AZURE"),
    listPublishedPathways("GRC"),
  ]);
  // Fortinet, GRC (as Governance) and Microsoft take their alphabetical places among the other vendors.
  const beforeFortinet = certifications.filter((certification) => certification.name < "Fortinet");
  const beforeGovernance = certifications.filter((certification) => certification.name >= "Fortinet" && certification.name < "Governance");
  const beforeMicrosoft = certifications.filter((certification) => certification.name >= "Governance" && certification.name < "Microsoft");
  const afterMicrosoft = certifications.filter((certification) => certification.name >= "Microsoft");
  const renderCertification = (certification: (typeof certifications)[number]) => {
      const Icon = certificationIcon(certification.slug);
      const total = certification.domains.reduce((sum, domain) => sum + domain._count.questions, 0);
      return <article className="program-row" key={certification.id}>
        <div className="program-mark"><Icon size={24} /></div><div className="program-main"><div className="program-kicker">{certification.examCode} <span>·</span> {certification.domains.length} exam domains</div><h2>{certification.name}</h2><p>{certification.description}</p><div className="program-domains">{certification.domains.map((domain) => <span key={domain.id}><small>{domain.objective}</small> {domain.name}</span>)}</div></div>
        <div className="program-action"><span>{total} questions</span><Link className="button button-primary" href={`/practice/${certification.slug}`}>Start practice <ArrowRight size={16} /></Link>{certification.slug === "ccna" && <Link className="program-labs-link" href="/labs"><Network size={14} /> Hands-on labs</Link>}</div>
      </article>;
  };
  return <main className="main-content inner-page">
    <div className="page-heading"><p className="eyebrow">Certifications</p><h1>Choose your certification.</h1><p>Every question bank is organised by the official exam domains, so you always know what you have covered.</p></div>
    <div className="program-list">
      {beforeFortinet.map(renderCertification)}
      {pathways.map((pathway) => (
        <article className="program-row" key={pathway.id}>
          <div className="program-mark"><ShieldCheck size={24} /></div>
          <div className="program-main"><div className="program-kicker">Fortinet NSE {pathway.level} <span>·</span> {pathway.modules.length} topics</div><h2>Fortinet {pathway.title}</h2><p>{pathway.summary}</p><div className="program-domains">{pathway.modules.map((module, index) => <span key={module.id}><small>{index + 1}</small> {module.title}</span>)}</div></div>
          <div className="program-action"><span>{pathwayQuestionCount(pathway)} questions</span><Link className="button button-primary" href={`/fortinet/${pathway.slug}`}>Start studying <ArrowRight size={16} /></Link>{pathway.labs.length > 0 && <Link className="program-labs-link" href="/fortinet/labs"><FlaskConical size={14} /> Simulated labs</Link>}</div>
        </article>
      ))}
      {beforeGovernance.map(renderCertification)}
      {grc.map((pathway) => (
        <article className="program-row" key={pathway.id}>
          <div className="program-mark"><Scale size={24} /></div>
          <div className="program-main"><div className="program-kicker">GRC <span>·</span> {pathway.modules.length} domains <span>·</span> Beginner to Advanced <span>·</span> 6-month study plan</div><h2>Governance, Risk &amp; Compliance</h2><p>{pathway.summary}</p><div className="program-domains">{pathway.modules.map((module, index) => <span key={module.id}><small>{index + 1}</small> {module.title}</span>)}</div></div>
          <div className="program-action"><span>{pathwayQuestionCount(pathway)} questions</span><Link className="button button-primary" href="/grc">Start practice <ArrowRight size={16} /></Link></div>
        </article>
      ))}
      {beforeMicrosoft.map(renderCertification)}
      {azure.map((pathway) => (
        <article className="program-row" key={pathway.id}>
          <div className="program-mark"><Cloud size={24} /></div>
          <div className="program-main"><div className="program-kicker">{pathway.slug.toUpperCase()} <span>·</span> {pathway.modules.length} exam domains</div><h2>Microsoft {pathway.title.split(": ")[1]}</h2><p>{pathway.summary}</p><div className="program-domains">{pathway.modules.map((module) => <span key={module.id}>{module.title}</span>)}</div></div>
          <div className="program-action"><span>{pathwayQuestionCount(pathway)} questions</span><Link className="button button-primary" href={`/azure/${pathway.slug}`}>Start practice <ArrowRight size={16} /></Link></div>
        </article>
      ))}
      {afterMicrosoft.map(renderCertification)}
    </div>
  </main>;
}