"use client";

import Link from "next/link";
import { ChevronLeft, RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function PostError({ reset }: { reset: () => void }) {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[60svh] w-full max-w-2xl items-center justify-center px-4 sm:px-6"
    >
      <section className="text-center" role="alert">
        <TriangleAlert
          aria-hidden="true"
          className="mx-auto mb-4 h-8 w-8 text-destructive"
        />
        <h1 className="text-xl font-semibold">게시물을 불러오지 못했습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          백엔드 서버의 실행 상태와 연결 설정을 확인한 뒤 다시 시도해 주세요.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw />
            다시 시도
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">
              <ChevronLeft />
              피드로 이동
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
