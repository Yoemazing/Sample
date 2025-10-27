"use client";
import StarRating from "@/components/StarRating";
import { useState } from "react";

export default function VoteClient({ slug, options }: { slug: string; options: { id: string; label: string }[] }) {
  const [scores, setScores] = useState<Record<string, number>>(() => Object.fromEntries(options.map((o) => [o.id, 0])));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const payload = { scores: options.map((o) => ({ optionId: o.id, stars: scores[o.id] || 0 })) };
      const res = await fetch(`/api/polls/${slug}/vote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("Failed to submit vote");
      setMessage("Thanks! Your vote has been recorded.");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      {options.map((o) => (
        <div key={o.id} className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <span className="text-slate-900 dark:text-slate-100">{o.label}</span>
          <StarRating value={scores[o.id] || 0} onChange={(v) => setScores((s) => ({ ...s, [o.id]: v }))} label={`Rate ${o.label}`} />
        </div>
      ))}
      <div>
        <button type="submit" disabled={loading} className="rounded-md bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:opacity-50">{loading ? "Submitting..." : "Submit vote"}</button>
      </div>
      {message && <p className="text-sm text-slate-700 dark:text-slate-300">{message}</p>}
    </form>
  );
}
