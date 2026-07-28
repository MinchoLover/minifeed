import { notFound } from "next/navigation";

import { PostDetail } from "@/components/minifeed/post-detail";
import { SetupState } from "@/components/minifeed/setup-state";
import { getPostDetail } from "@/lib/minifeed/data";
import { hasMiniFeedApiUrl } from "@/lib/minifeed/env";
import { getGuestIdForRead } from "@/lib/minifeed/guest";
import { isUuid } from "@/lib/minifeed/validation";

export default async function PostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = await params;

  if (!isUuid(postId)) {
    notFound();
  }

  if (!hasMiniFeedApiUrl()) {
    return (
      <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <SetupState />
      </main>
    );
  }

  const post = await getPostDetail(postId, await getGuestIdForRead());

  if (!post) {
    notFound();
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
      <PostDetail post={post} />
    </main>
  );
}
