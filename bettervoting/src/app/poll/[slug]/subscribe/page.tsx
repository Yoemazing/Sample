import { prisma } from "@/lib/db";
import SubscribeClient from "./SubscribeClient";

export default async function SubscribePage({ params }: { params: { slug: string } }) {
  const poll = await prisma.poll.findUnique({ where: { slug: params.slug } });
  if (!poll) return <div className="p-6">Poll not found</div>;

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">Get results by email</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-300">Enter your email and we'll notify you when results are available.</p>
      <SubscribeClient slug={poll.slug} />
    </div>
  );
}
