import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const voteSchema = z.object({
  scores: z.array(z.object({ optionId: z.string(), stars: z.number().int().min(0).max(5) })).min(1),
  voterKey: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const data = voteSchema.parse(body);

    const poll = await prisma.poll.findUnique({ where: { slug }, include: { options: true } });
    if (!poll) return NextResponse.json({ error: "Poll not found" }, { status: 404 });

    const optionIds = new Set(poll.options.map((o) => o.id));
    for (const s of data.scores) {
      if (!optionIds.has(s.optionId)) {
        return NextResponse.json({ error: "Invalid optionId in scores" }, { status: 400 });
      }
    }

    const vote = await prisma.vote.create({
      data: {
        pollId: poll.id,
        voterKey: data.voterKey,
        scores: { create: data.scores.map((s) => ({ optionId: s.optionId, stars: s.stars })) },
      },
    });

    return NextResponse.json({ id: vote.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
