"use client";

import { useState } from "react";
import { StartExam, type ExamSettings } from "@/components/nse/start-exam";

type Props = {
  base: string;
  pathway: string;
  modules: { slug: string; title: string }[];
  /** Fixes the domain, for a domain's own page. */
  module?: string;
  signedIn: boolean;
};

const DIFFICULTIES = [["", "All levels"], ["BEGINNER", "Beginner"], ["INTERMEDIATE", "Intermediate"], ["ADVANCED", "Advanced"]] as const;
const SOURCES = [["ALL", "Any question"], ["NEW", "Questions I haven't answered"], ["INCORRECT", "Questions I got wrong"], ["BOOKMARKED", "My bookmarked questions"]] as const;
const COUNTS = [10, 25, 50, 500] as const;

/** Untimed practice with instant feedback, narrowed by domain, difficulty and the student's own history. */
export function PracticeBuilder({ base, pathway, modules, module: fixed, signedIn }: Props) {
  const [module, setModule] = useState(fixed ?? "");
  const [difficulty, setDifficulty] = useState<"" | NonNullable<ExamSettings["difficulty"]>>("");
  const [source, setSource] = useState<NonNullable<ExamSettings["source"]>>("ALL");
  const [count, setCount] = useState<number>(10);

  return (
    <div className="nse-builder">
      <div className="nse-builder-fields">
        {!fixed && (
          <label className="field-label">Domain
            <select className="text-input select-input" value={module} onChange={(event) => setModule(event.target.value)}>
              <option value="">All {modules.length} domains</option>
              {modules.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}
            </select>
          </label>
        )}
        <label className="field-label">Difficulty
          <select className="text-input select-input" value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}>
            {DIFFICULTIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="field-label">Questions
          <select className="text-input select-input" value={source} onChange={(event) => setSource(event.target.value as typeof source)}>
            {SOURCES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="field-label">Length
          <select className="text-input select-input" value={count} onChange={(event) => setCount(Number(event.target.value))}>
            {COUNTS.map((value) => <option key={value} value={value}>{value === 500 ? "Every matching question" : `Up to ${value} questions`}</option>)}
          </select>
        </label>
      </div>
      <StartExam
        base={base}
        pathway={pathway}
        mode="PRACTICE"
        module={module || undefined}
        difficulty={difficulty || undefined}
        source={source}
        count={count}
        label="Start practice"
        signedIn={signedIn}
      />
    </div>
  );
}
