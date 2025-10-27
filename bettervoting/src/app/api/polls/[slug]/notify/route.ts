import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendFriendlyNotification } from "@/lib/mailer";

export async function POST(_: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const poll = await prisma.poll.findUnique({
    where: { slug },
    include: { subscriptions: true },
  });
  if (!poll) return NextResponse.json({ error: "Poll not found" }, { status: 404 });

  const subject = `Results for: ${poll.title}`;
  const url = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/poll/${poll.slug}/results`;
  const html = `<p>Hello from BetterVoting!</p><p>Your poll results are ready: <a href="${url}">${url}</a></p>`;

  for (const sub of poll.subscriptions) {
    await sendFriendlyNotification(sub.email, subject, html);
  }

  return NextResponse.json({ sent: poll.subscriptions.length });
}
