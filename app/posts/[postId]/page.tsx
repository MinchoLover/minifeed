import { notFound } from "next/navigation";

import { PostDetail } from "@/components/minifeed/post-detail";
import { SetupState } from "@/components/minifeed/setup-state";
import { getPostDetail } from "@/lib/minifeed/data";
import { hasEnvVars } from "@/lib/utils";

export default async function PostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  if (!hasEnvVars) {
    return (
      <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <SetupState />
      </main>
    );
  }

  const { postId } = await params;
  const post = await getPostDetail(postId);

  if (!post) {
    notFound();
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 sm:px-6">
      <PostDetail post={post} />
    </main>
  );
}
