import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function ResultsPage({ params }: { params: { slug: string } }) {
  const poll = await prisma.poll.findUnique({
    where: { slug: params.slug },
    include: { options: true, votes: { include: { scores: true } } },
  });
  if (!poll) return <div className="p-6">Poll not found</div>;

  // Score round
  const totals = new Map<string, number>();
  for (const opt of poll.options) totals.set(opt.id, 0);
  for (const v of poll.votes) {
    for (const s of v.scores) {
      totals.set(s.optionId, (totals.get(s.optionId) || 0) + s.stars);
    }
  }
  const ranked = [...totals.entries()]
    .map(([optionId, total]) => ({ optionId, total, label: poll.options.find((o) => o.id === optionId)!.label }))
    .sort((a, b) => b.total - a.total);

  // Runoff
  const finalists = ranked.slice(0, Math.min(2, ranked.length));
  let winner: typeof finalists[number] | null = finalists[0] ?? null;
  let aBeatsB = 0;
  let bBeatsA = 0;
  if (finalists.length === 2) {
    const [a, b] = finalists;
    for (const v of poll.votes) {
      const aScore = v.scores.find((s) => s.optionId === a.optionId)?.stars ?? 0;
      const bScore = v.scores.find((s) => s.optionId === b.optionId)?.stars ?? 0;
      if (aScore > bScore) aBeatsB++;
      else if (bScore > aScore) bBeatsA++;
    }
    if (aBeatsB !== bBeatsA) winner = aBeatsB > bBeatsA ? finalists[0] : finalists[1];
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">Results: {poll.title}</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-300">STAR: Score Then Automatic Runoff</p>

      <div className="mt-6 space-y-3">
        {ranked.map((r, i) => (
          <div key={r.optionId} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-medium">{i + 1}. {r.label}</span>
              <span className="tabular-nums">{r.total}</span>
            </div>
            <div className="mt-2 h-2 rounded bg-slate-200 dark:bg-slate-800">
              <div
                className="h-2 rounded bg-sky-500"
                style={{ width: `${ranked[0]?.total ? (r.total / ranked[0].total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {finalists.length === 2 && (
        <div className="mt-8 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold">Runoff</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {finalists[0].label} vs {finalists[1].label}
          </p>
          <p className="mt-2">{finalists[0].label} beats {finalists[1].label} on {aBeatsB} ballots</p>
          <p>{finalists[1].label} beats {finalists[0].label} on {bBeatsA} ballots</p>
          <p className="mt-2 font-medium">Winner: {winner?.label ?? "Tied (falls back to score leader)"}</p>
        </div>
      )}

      <div className="mt-8">
        <Link href={`/poll/${poll.slug}`} className="text-sky-700 underline">Back to poll</Link>
      </div>
    </div>
  );
}
