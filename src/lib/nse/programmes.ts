import type { NseProgramme } from "@prisma/client";

type ProgrammeConfig = {
  key: NseProgramme;
  base: string;
  name: string;
  /** Used in "Your … progress". */
  short: string;
  vendor: string;
  docs: string;
  start: string;
  startLabel: string;
  /** Extra class on the page's <main>, for the programme's accent colour. */
  pageClass: string;
  /** What the pathway's modules are called in running text. */
  domainWord: string;
  domainHeading: string;
  objectivesHeading: string;
  officialHeading: string;
  /** Label for the link to the pathway's official page, or null to leave it out. */
  officialLinkLabel: string | null;
  sourcesChecked: string;
  /** Finishes "This is CertMastery's own assessment with original questions. …". */
  examNote: string;
  markingNote: string;
  ownSettingsNote: string;
  scaleNote: string;
  /** Difficulty and source filters, lasting bookmarks and the study plan. */
  studyTools: boolean;
};

// What differs between programmes that share the pathway, exam and readiness engine.
export const PROGRAMMES = {
  FORTINET: {
    key: "FORTINET", base: "/fortinet", name: "Fortinet NSE Academy", short: "Fortinet", vendor: "Fortinet", docs: "Fortinet's documentation", start: "/fortinet/nse-1", startLabel: "Start at NSE 1",
    pageClass: "", domainWord: "modules", domainHeading: "Practise by topic", objectivesHeading: "Fortinet's objectives for this domain", officialHeading: "Official exam", officialLinkLabel: "Fortinet's page", sourcesChecked: "Fortinet's site",
    examNote: "It isn't a Fortinet exam, and its score doesn't predict or guarantee an official result.",
    markingNote: "Answers count only when fully correct, which matches Fortinet's stated marking for its exams.",
    ownSettingsNote: "Mock settings and scores are CertMastery's own, not Fortinet's.",
    scaleNote: "Fortinet doesn't publish pass marks on the exam pages we checked.",
    studyTools: false,
  },
  AZURE: {
    key: "AZURE", base: "/azure", name: "Microsoft Azure", short: "Azure", vendor: "Microsoft", docs: "Microsoft Learn", start: "/azure/az-104", startLabel: "Start AZ-104",
    pageClass: "azure-page", domainWord: "domains", domainHeading: "Practise by exam domain", objectivesHeading: "Microsoft's objectives for this domain", officialHeading: "Official exam", officialLinkLabel: "Microsoft's page", sourcesChecked: "Microsoft's site",
    examNote: "It isn't a Microsoft exam, and its score doesn't predict or guarantee an official result.",
    markingNote: "Answers count only when fully correct.",
    ownSettingsNote: "Mock settings and scores are CertMastery's own, not Microsoft's.",
    scaleNote: "Microsoft reports exam results on its own scale, where 700 passes, and this score isn't on that scale.",
    studyTools: false,
  },
  GRC: {
    key: "GRC", base: "/grc", name: "GRC – Governance, Risk & Compliance", short: "GRC", vendor: "the issuing body", docs: "the current text of each standard or law", start: "/grc", startLabel: "Start the GRC programme",
    pageClass: "grc-page", domainWord: "domains", domainHeading: "Practise by domain", objectivesHeading: "Topics in this domain", officialHeading: "Frameworks covered", officialLinkLabel: null, sourcesChecked: "the publishers' and regulators' sites",
    examNote: "It isn't an exam from ISO, ISACA, NIST, the IIA or any other certification body, and its score doesn't predict or guarantee a result in any of them.",
    markingNote: "Each question has exactly one correct answer.",
    ownSettingsNote: "Exam lengths, timings and scores are CertMastery's own practice settings, not those of any certification body.",
    scaleNote: "GRC certifications each set their own pass marks and scales, and this score isn't on any of them.",
    studyTools: true,
  },
} as const satisfies Record<NseProgramme, ProgrammeConfig>;

export type Programme = (typeof PROGRAMMES)[NseProgramme];

export const programmeOf = (key: NseProgramme | null | undefined): Programme => PROGRAMMES[key ?? "FORTINET"];
