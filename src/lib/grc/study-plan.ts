// The six-month GRC study plan: one domain a month, with a weekly focus. Each month maps to a domain's module
// slug, and a student's "month complete" mark is stored as NseModuleProgress for that module.

export const GRC_PATHWAY = "grc-professional";

export type StudyMonth = { month: number; module: string; title: string; goal: string; weeks: [string, string, string, string]; target: string };

export const STUDY_PLAN: StudyMonth[] = [
  {
    month: 1, module: "governance", title: "GRC Fundamentals & IT Governance",
    goal: "Understand how governance, risk and compliance fit together, and how boards direct and oversee IT.",
    weeks: ["GRC foundations, and governance compared with management", "Roles, accountability, segregation of duties and the Three Lines Model", "Strategy alignment, and policies, standards and procedures", "COBIT 2019, NIST CSF 2.0 GOVERN and security governance; review weak topics"],
    target: "Answer all 50 domain questions and reach 70% or more in practice.",
  },
  {
    month: 2, module: "risk-management", title: "Enterprise Risk Management",
    goal: "Assess, treat and report risk using ISO 31000 concepts and quantitative techniques.",
    weeks: ["Risk fundamentals and the ISO 31000 process", "Risk assessment, matrices and risk treatment options", "Appetite, tolerance, risk ownership and key risk indicators", "Quantitative analysis (SLE, ARO, ALE) and business impact analysis; review"],
    target: "Answer all 50 domain questions and reach 70% or more in practice.",
  },
  {
    month: 3, module: "iso-27001", title: "Information Security & ISO/IEC 27001:2022",
    goal: "Know the ISMS requirements in clauses 4 to 10 and how Annex A controls are selected and justified.",
    weeks: ["Context, scope, leadership and interested parties", "Risk assessment, risk treatment and the Statement of Applicability", "Annex A themes: organisational, people, physical and technological controls", "Internal audit, management review and corrective action; review"],
    target: "Answer all 50 domain questions and reach 70% or more in practice.",
  },
  {
    month: 4, module: "compliance-privacy", title: "Regulatory Compliance & Data Privacy",
    goal: "Apply the Kenya Data Protection Act, 2019, know when the GDPR applies, and place PCI DSS and ISO/IEC 27701 correctly.",
    weeks: ["Compliance programmes, and laws compared with voluntary standards", "Kenya Data Protection Act, 2019, its Regulations and the ODPC", "GDPR scope and principles, data subject rights, and controllers and processors", "Privacy by design, breaches, transfers, PCI DSS and ISO/IEC 27701; review"],
    target: "Answer all 50 domain questions and reach 70% or more in practice.",
  },
  {
    month: 5, module: "it-audit", title: "IT Auditing & Assurance",
    goal: "Plan and carry out risk-based IT audits, judge evidence, and report findings that get fixed.",
    weeks: ["Audit principles, ISO 19011, independence and ethics", "Risk-based planning, the audit risk model and scoping", "Evidence, sampling, and IT general and application controls", "Technical audits, findings, reporting and follow-up; review"],
    target: "Answer all 50 domain questions and reach 70% or more in practice.",
  },
  {
    month: 6, module: "continuity-third-party", title: "Business Continuity, Third-Party Risk & GRC Operations",
    goal: "Bring it together: continuity, suppliers, cloud, day-to-day GRC operations, then full timed exams.",
    weeks: ["ISO 22301, BIA, RTO, RPO and MTPD", "Crisis and incident management, third-party and cloud risk", "GRC operations and programme maturity", "Take the 100-question mock exam, review every incorrect answer, then retake it"],
    target: "Answer all 50 domain questions and score 70% or more on a full mock exam.",
  },
];
