import Link from "next/link";
import { ChevronLeft, FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function PostNotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[60svh] w-full max-w-2xl items-center justify-center px-4 sm:px-6"
    >
      <section className="text-center">
        <FileQuestion
          aria-hidden="true"
          className="mx-auto mb-4 h-8 w-8 text-muted-foreground"
        />
        <h1 className="text-xl font-semibold">게시물을 찾을 수 없습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          삭제되었거나 올바르지 않은 게시물 주소입니다.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/">
            <ChevronLeft />
            피드로 돌아가기
          </Link>
        </Button>
      </section>
    </main>
  );
}
