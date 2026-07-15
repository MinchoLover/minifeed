export function FeedSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="divide-y border-y" aria-label="피드 불러오는 중" role="status">
      {Array.from({ length: count }, (_, index) => (
        <div className="space-y-4 py-6" key={index}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <div className="h-3 w-20 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
            <div className="h-3 w-24 animate-pulse rounded bg-muted motion-reduce:animate-none" />
          </div>
          <div className="aspect-[4/3] animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-muted motion-reduce:animate-none" />
          </div>
        </div>
      ))}
      <span className="sr-only">게시물을 불러오고 있습니다.</span>
    </div>
  );
}
