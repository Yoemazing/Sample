import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-3xl font-semibold">BetterVoting</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Create a STAR voting poll and share it in seconds.
      </p>
      <div className="mt-6">
        <Link href="/create" className="rounded-md bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700">
          Make a Quick Poll
        </Link>
      </div>
    </div>
  );
}
