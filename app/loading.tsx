import { FeedSkeleton } from "@/components/minifeed/feed-skeleton";

export default function Loading() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
      <div className="space-y-2 pb-5 pt-8">
        <div className="h-7 w-28 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-56 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <FeedSkeleton />
    </main>
  );
}
