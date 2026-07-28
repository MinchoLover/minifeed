import { Newspaper } from "lucide-react";

import { FeedList } from "@/components/minifeed/feed-list";
import { SetupState } from "@/components/minifeed/setup-state";
import { getFeedPage } from "@/lib/minifeed/data";
import { hasMiniFeedApiUrl } from "@/lib/minifeed/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!hasMiniFeedApiUrl()) {
    return (
      <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <SetupState />
      </main>
    );
  }

  const initialPage = await getFeedPage();

  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
      <div className="pb-5 pt-8">
        <h1 className="text-2xl font-semibold">최신 피드</h1>
      </div>

      {initialPage.posts.length > 0 ? (
        <FeedList initialPage={initialPage} />
      ) : (
        <section className="border-y py-20 text-center" role="status">
          <Newspaper
            aria-hidden="true"
            className="mx-auto mb-4 h-8 w-8 text-muted-foreground"
          />
          <h2 className="font-semibold">아직 게시물이 없습니다</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            첫 게시물이 등록되면 이곳에서 확인할 수 있습니다.
          </p>
        </section>
      )}
    </main>
  );
}
