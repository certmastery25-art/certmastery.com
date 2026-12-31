// The GRC (Governance, Risk & Compliance) programme: one pathway of six domains, 50 original questions each.
// It prepares for professional GRC study in general. It isn't an exam from, or endorsed by, ISO, ISACA, NIST,
// the IIA or any other certification body, and no question is taken from a real examination.
// Written with AI help: questions are stored as AI_DRAFT until a qualified person reviews them.
import type { SeedModule, SeedPathway } from "../nse/types";
import { toSeed, type GrcItem } from "./helpers";
import { governanceQuestions } from "./questions/d1-governance";
import { riskQuestions } from "./questions/d2-risk";
import { isoQuestions } from "./questions/d3-iso27001";
import { complianceQuestions } from "./questions/d4-compliance";
import { auditQuestions } from "./questions/d5-audit";
import { continuityQuestions } from "./questions/d6-continuity";

type Objective = NonNullable<SeedModule["examObjectives"]>[number];
const topic = (slug: string, title: string, skills: string[]): Objective => ({ slug, title, skills });

export const SOURCES = {
  iso: "https://www.iso.org/",
  isaca: "https://www.isaca.org/resources/cobit",
  nist: "https://www.nist.gov/cyberframework",
  iia: "https://www.theiia.org/",
  odpc: "https://www.odpc.go.ke/",
  kenyaLaw: "https://new.kenyalaw.org/",
  gdpr: "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
  pci: "https://www.pcisecuritystandards.org/",
};

function domain(slug: string, title: string, summary: string, sources: string[], topics: Objective[], items: GrcItem[]): SeedModule {
  return {
    slug,
    title,
    summary,
    weight: 1,
    objectives: topics.map((item) => item.title),
    concepts: [],
    sources,
    examObjectives: topics,
    questions: items.map(toSeed),
  };
}

export const GRC_DOMAINS = [
  domain("governance", "GRC Fundamentals & IT Governance", "What GRC is, corporate and IT governance, roles, strategy alignment, policies, COBIT 2019 and security governance.", [SOURCES.isaca, SOURCES.iso, SOURCES.nist], [
    topic("grc-foundations", "GRC foundations", ["Define governance, risk management and compliance", "Explain how an integrated GRC approach works"]),
    topic("corporate-it-governance", "Corporate and IT governance", ["Distinguish governance from management", "Describe board and committee oversight"]),
    topic("roles-accountability", "Roles and accountability", ["Assign accountability and responsibility", "Apply segregation of duties and the Three Lines Model"]),
    topic("strategy-alignment", "Strategy alignment", ["Align IT with business objectives", "Prioritise investment by value and risk"]),
    topic("policy-framework", "Policies, standards and procedures", ["Distinguish policies, standards, procedures and guidelines", "Manage the policy life cycle"]),
    topic("frameworks-cobit", "Governance frameworks", ["Apply COBIT 2019 governance and management objectives", "Choose between COBIT, ISO and NIST frameworks"]),
    topic("security-governance", "Information security governance", ["Apply NIST CSF 2.0's GOVERN function", "Report security risk to the board"]),
  ], governanceQuestions),
  domain("risk-management", "Enterprise Risk Management", "Risk concepts, assessment and treatment, appetite and tolerance, quantitative analysis, risk ownership and reporting, and business impact analysis.", [SOURCES.iso, SOURCES.nist, SOURCES.isaca], [
    topic("risk-fundamentals", "Risk fundamentals", ["Define risk, threat, vulnerability and impact", "Apply the ISO 31000 principles and process"]),
    topic("risk-assessment", "Risk assessment", ["Identify, analyse and evaluate risks", "Use likelihood and impact matrices"]),
    topic("risk-treatment", "Risk treatment", ["Choose between avoiding, reducing, sharing and accepting risk", "Evaluate residual risk"]),
    topic("appetite-tolerance", "Risk appetite and tolerance", ["Distinguish appetite, tolerance and capacity", "Escalate risks outside appetite"]),
    topic("quantitative", "Quantitative risk analysis", ["Calculate SLE, ARO and ALE", "Judge the cost-effectiveness of controls"]),
    topic("ownership-reporting", "Risk ownership and reporting", ["Assign risk owners", "Use risk registers and key risk indicators"]),
    topic("bia", "Business impact analysis", ["Assess impacts over time", "Link impact analysis to risk decisions"]),
  ], riskQuestions),
  domain("iso-27001", "Information Security & ISO/IEC 27001:2022", "ISMS context and scope, risk assessment and the Statement of Applicability, Annex A controls, operations, and performance evaluation.", [SOURCES.iso], [
    topic("isms-context", "ISMS context, leadership and scope", ["Apply ISO/IEC 27001:2022 clauses 4 and 5", "Define ISMS scope and interested parties"]),
    topic("risk-requirements", "Risk assessment, treatment and the SoA", ["Apply clause 6.1 risk requirements", "Prepare a Statement of Applicability"]),
    topic("annex-a", "Annex A control themes", ["Recall the four control themes of ISO/IEC 27001:2022", "Select controls using ISO/IEC 27002:2022"]),
    topic("access-assets", "Access control and asset management", ["Apply identity, access and asset controls", "Classify and handle information"]),
    topic("operations-controls", "Operational security controls", ["Apply technological controls such as logging, backup and vulnerability management", "Manage changes and suppliers securely"]),
    topic("performance-improvement", "Performance evaluation and improvement", ["Run internal audits and management reviews", "Handle nonconformity and corrective action"]),
  ], isoQuestions),
  domain("compliance-privacy", "Regulatory Compliance & Data Privacy", "Compliance programmes, the Kenya Data Protection Act 2019 and its Regulations, the GDPR, data subject rights, privacy by design, breaches and transfers, PCI DSS and ISO/IEC 27701.", [SOURCES.odpc, SOURCES.kenyaLaw, SOURCES.gdpr, SOURCES.pci, SOURCES.iso], [
    topic("compliance-programmes", "Compliance programmes", ["Identify legal, regulatory and contractual obligations", "Distinguish laws from voluntary standards"]),
    topic("kenya-dpa", "Kenya Data Protection Act, 2019", ["Apply the Act's principles, registration and lawful bases", "Describe the ODPC's role"]),
    topic("gdpr-principles", "GDPR principles and scope", ["Decide when the GDPR applies to an organisation outside the EU", "Apply the GDPR principles"]),
    topic("rights-roles", "Data subject rights and roles", ["Handle data subject requests", "Distinguish data controllers from data processors"]),
    topic("privacy-engineering", "Privacy by design and DPIAs", ["Apply data protection by design and by default", "Decide when an impact assessment is needed"]),
    topic("breach-transfers", "Breaches and cross-border transfers", ["Respond to personal data breaches", "Assess transfers of personal data abroad"]),
    topic("contracts-standards", "Contracts, PCI DSS and ISO/IEC 27701", ["Apply PCI DSS scope and requirements", "Use ISO/IEC 27701 for a privacy information management system"]),
  ], complianceQuestions),
  domain("it-audit", "IT Auditing & Assurance", "Audit principles and ethics, risk-based planning, evidence and sampling, IT general and application controls, technical audits, and reporting and follow-up.", [SOURCES.iso, SOURCES.isaca, SOURCES.iia], [
    topic("audit-fundamentals", "Audit fundamentals and ethics", ["Explain the purpose of IT audit and ISO 19011", "Protect independence and confidentiality"]),
    topic("audit-planning", "Audit planning and risk", ["Build a risk-based audit plan", "Apply the audit risk model"]),
    topic("evidence-testing", "Evidence, testing and sampling", ["Judge the sufficiency and reliability of evidence", "Choose sampling and testing techniques"]),
    topic("itgc-application", "IT general and application controls", ["Test change management and access controls", "Classify application controls"]),
    topic("technical-audits", "Technical audits", ["Audit backups, networks, incidents and vulnerability management", "Challenge the completeness of metrics"]),
    topic("reporting-followup", "Reporting and follow-up", ["Write complete findings and root-cause recommendations", "Verify corrective actions"]),
  ], auditQuestions),
  domain("continuity-third-party", "Business Continuity, Third-Party Risk & GRC Operations", "ISO 22301, recovery objectives, crisis and incident response, supplier and cloud risk, GRC operations, and programme maturity.", [SOURCES.iso, SOURCES.nist, SOURCES.iia, SOURCES.odpc], [
    topic("bcm-iso22301", "Business continuity and ISO 22301", ["Apply ISO 22301:2019 BCMS requirements", "Plan and run exercises"]),
    topic("bia-objectives", "BIA and recovery objectives", ["Set RTO, RPO and MTPD", "Close gaps between recovery capability and requirements"]),
    topic("crisis-incident", "Crisis and incident management", ["Coordinate crisis response and communications", "Learn from incidents"]),
    topic("third-party", "Third-party risk management", ["Run due diligence, tiering, monitoring and offboarding", "Manage fourth-party and concentration risk"]),
    topic("cloud-contracts", "Cloud and outsourcing contracts", ["Apply the shared responsibility model", "Assess exit, location and assurance terms"]),
    topic("grc-operations", "GRC operations", ["Run obligations registers, control mapping and exceptions", "Report risk to the board"]),
    topic("programme-maturity", "Programme maturity and improvement", ["Use maturity models and PDCA", "Prioritise and measure a GRC improvement roadmap"]),
  ], continuityQuestions),
];

export const FRAMEWORKS = [
  "COBIT 2019",
  "NIST Cybersecurity Framework (CSF) 2.0",
  "ISO 31000:2018 Risk management",
  "ISO/IEC 27001:2022 and ISO/IEC 27002:2022",
  "ISO 22301:2019 Business continuity management systems",
  "ISO 19011:2018 Guidelines for auditing management systems",
  "ISO/IEC 27701 Privacy information management",
  "IIA Three Lines Model",
  "Kenya Data Protection Act, 2019 and the Data Protection Regulations, 2021",
  "EU General Data Protection Regulation (GDPR), where it applies",
  "PCI DSS v4.0.1",
];

const grc: SeedPathway = {
  slug: "grc-professional",
  programme: "GRC",
  level: 1,
  title: "GRC: Governance, Risk & Compliance",
  summary: "Prepare for professional GRC examinations through comprehensive practice questions covering IT governance, enterprise risk management, information security, regulatory compliance, data privacy, auditing, business continuity and third-party risk management.",
  overview: "Six domains of 50 original practice questions each, from Beginner to Advanced, written around current frameworks and Kenyan and international privacy law. Study one domain a month over six months, or use the practice builder and timed exams. Every question explains the correct answer and why each other option is wrong.",
  prerequisites: ["None. Some familiarity with how organisations use IT helps."],
  objectives: GRC_DOMAINS.map((module) => module.title),
  officialExams: FRAMEWORKS,
  officialUrl: SOURCES.iso,
  officialSpec: "CertMastery's GRC programme is independent practice material. It isn't affiliated with or endorsed by ISO, IEC, ISACA, NIST, the IIA, the ODPC, the PCI Security Standards Council or any certification body, and its questions aren't taken from CISA, CRISC, CISM or any other real examination. Laws and standards change, so check the current text before relying on it.",
  status: "PUBLISHED",
  // 100 questions in 120 minutes is CertMastery's own exam format.
  mock: [100, 120],
  target: 300,
  modules: GRC_DOMAINS,
};

export const grcPathways: SeedPathway[] = [grc];
