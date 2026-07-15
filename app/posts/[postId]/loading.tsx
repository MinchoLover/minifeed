import { DetailSkeleton } from "@/components/minifeed/detail-skeleton";

export default function PostLoading() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
      <DetailSkeleton />
    </main>
  );
}
