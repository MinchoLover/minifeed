export function DetailSkeleton() {
  return (
    <div aria-label="게시물 상세 불러오는 중" role="status">
      <div className="mb-5 mt-6 h-10 w-16 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      <div className="mb-4 flex items-center gap-3">
        <div className="h-10 w-10 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-28 animate-pulse rounded bg-muted motion-reduce:animate-none" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        </div>
      </div>
      <div className="aspect-[4/3] animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      <div className="space-y-2 py-5">
        <div className="h-3 w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="border-t pt-6">
        <div className="h-5 w-24 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="mt-5 h-24 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      </div>
      <span className="sr-only">게시물과 댓글을 불러오고 있습니다.</span>
    </div>
  );
}
