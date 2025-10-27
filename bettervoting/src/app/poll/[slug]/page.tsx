import { prisma } from "@/lib/db";
import Link from "next/link";
import VoteClient from "./vote-client";

export default async function PollPage({ params }: { params: { slug: string } }) {
  const poll = await prisma.poll.findUnique({ where: { slug: params.slug }, include: { options: true } });
  if (!poll) return <div className="p-6">Poll not found</div>;

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">{poll.title}</h1>
      {poll.description && <p className="mt-1 text-slate-600 dark:text-slate-300">{poll.description}</p>}
      <VoteClient slug={poll.slug} options={poll.options.map((o) => ({ id: o.id, label: o.label }))} />
      <div className="mt-6">
        <Link href={`/poll/${poll.slug}/results`} className="text-sky-700 underline">View results</Link>
      </div>
    </div>
  );
}
