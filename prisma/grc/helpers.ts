import type { SeedQuestion } from "../nse/types";

/** B: Beginner, I: Intermediate, A: Advanced. */
export type Level = "B" | "I" | "A";
/** S: scenario-based, C: conceptual, P: practical application, X: analytical and decision-making. */
export type Kind = "S" | "C" | "P" | "X";

/**
 * One GRC question as written. `ok` is the correct answer and `no` the three distractors, each with why it is
 * right or wrong. Explanations never refer to option letters, because options are shuffled for every attempt.
 */
export type GrcItem = {
  id: string;
  obj: string;
  topic: string;
  d: Level;
  s: Kind;
  /** The framework, standard or law the question applies. */
  fw: string;
  /** A clause, section, control or other reference that has been checked; general where no exact one applies. */
  ref: string;
  p: string;
  /** A case study, table or figures shown above the question. */
  x?: string;
  ok: [text: string, why: string];
  no: [text: string, why: string][];
  e: string;
  lo: string;
};

const LEVELS = { B: "BEGINNER", I: "INTERMEDIATE", A: "ADVANCED" } as const;
const KINDS = { S: "SCENARIO", C: "CONCEPTUAL", P: "PRACTICAL", X: "ANALYTICAL" } as const;

/** Where the correct answer sits in the stored options, rotating A to D by question number. */
export const correctPosition = (id: string) => (Number(id.replace(/\D/g, "")) - 1) % 4;

export function toSeed(item: GrcItem): SeedQuestion {
  const answers = [...item.no];
  answers.splice(correctPosition(item.id), 0, item.ok);
  return {
    id: item.id,
    obj: item.obj,
    topic: item.topic,
    d: LEVELS[item.d],
    style: KINDS[item.s],
    tech: item.fw,
    ref: item.ref,
    lo: item.lo,
    p: item.p,
    x: item.x,
    e: item.e,
    a: answers.map(([text, why]) => [text, why]),
    c: [correctPosition(item.id)],
  };
}
