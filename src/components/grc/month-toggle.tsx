"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

/** Marks a study plan month complete, stored as progress on that month's domain. */
export function MonthToggle({ pathway, module, completed }: { pathway: string; module: string; completed: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState(completed);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");
    const response = await fetch("/api/nse/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pathway, module, completed: !done }) }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setError("Couldn't save. Try again.");
      return;
    }
    setDone(!done);
    router.refresh();
  }

  return (
    <div className="grc-month-toggle">
      <button type="button" className={`button ${done ? "button-secondary" : "button-primary"}`} onClick={toggle} disabled={busy} aria-pressed={done}>
        {done ? <CheckCircle2 size={16} /> : <Circle size={16} />} {done ? "Month complete" : "Mark month complete"}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}
