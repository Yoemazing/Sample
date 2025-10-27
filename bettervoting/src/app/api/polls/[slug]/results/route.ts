import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Compute STAR results: Score Then Automatic Runoff
// 1) Sum stars per option (score round)
// 2) Pick top two scorers
// 3) Runoff: count how many ballots rate finalist A > B and vice versa
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const poll = await prisma.poll.findUnique({
    where: { slug },
    include: {
      options: true,
      votes: { include: { scores: true } },
    },
  });

  if (!poll) return NextResponse.json({ error: "Poll not found" }, { status: 404 });

  // Score totals
  const totals = new Map<string, number>();
  for (const opt of poll.options) totals.set(opt.id, 0);
  for (const vote of poll.votes) {
    for (const s of vote.scores) {
      totals.set(s.optionId, (totals.get(s.optionId) || 0) + s.stars);
    }
  }

  const ranked = [...totals.entries()]
    .map(([optionId, total]) => ({ optionId, total, label: poll.options.find((o) => o.id === optionId)!.label }))
    .sort((a, b) => b.total - a.total);

  const finalists = ranked.slice(0, Math.min(2, ranked.length));

  let runoff: null | { aId: string; bId: string; aBeatsB: number; bBeatsA: number } = null;
  if (finalists.length === 2) {
    const [a, b] = finalists;
    let aBeatsB = 0;
    let bBeatsA = 0;
    for (const vote of poll.votes) {
      const aScore = vote.scores.find((s) => s.optionId === a.optionId)?.stars ?? 0;
      const bScore = vote.scores.find((s) => s.optionId === b.optionId)?.stars ?? 0;
      if (aScore > bScore) aBeatsB++;
      else if (bScore > aScore) bBeatsA++;
    }
    runoff = { aId: a.optionId, bId: b.optionId, aBeatsB, bBeatsA };
  }

  return NextResponse.json({
    poll: { id: poll.id, title: poll.title, description: poll.description, slug: poll.slug },
    totals: ranked,
    finalists: finalists.map((f) => ({ optionId: f.optionId, label: f.label })),
    runoff,
    winner:
      runoff && (runoff.aBeatsB !== runoff.bBeatsA)
        ? (runoff.aBeatsB > runoff.bBeatsA ? finalists[0] : finalists[1])
        : finalists[0] ?? null,
  });
}
