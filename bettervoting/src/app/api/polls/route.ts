import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateSlug } from "@/lib/slug";

const pollSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  options: z.array(z.string().min(1).max(100)).min(2).max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = pollSchema.parse(body);

    const slug = generateSlug();

    const poll = await prisma.poll.create({
      data: {
        title: data.title,
        description: data.description,
        slug,
        options: { create: data.options.map((label) => ({ label })) },
      },
      include: { options: true },
    });

    return NextResponse.json({ id: poll.id, slug: poll.slug }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
