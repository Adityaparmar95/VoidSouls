import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerSession } from "@/lib/session";
import { fetchCirclePosts, fetchCircles } from "@/lib/store";
import { CirclesPanel } from "@/components/circles-panel";

export const dynamic = "force-dynamic";

export default async function CirclesPage() {
  const session = await getServerSession();
  const [circles, posts] = await Promise.all([
    fetchCircles(session?.userId),
    fetchCirclePosts(session?.userId),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to workspace</span>
        </Link>
      </div>

      <h1 className="sr-only">Student interest circles</h1>
      <CirclesPanel initialCircles={circles} initialPosts={posts} />
    </div>
  );
}
