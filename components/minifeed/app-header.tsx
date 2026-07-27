import Link from "next/link";
import { UserRound } from "lucide-react";

import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasMiniFeedApiUrl } from "@/lib/minifeed/env";

export function AppHeader() {
  const viewerLabel = hasMiniFeedApiUrl()
    ? "게스트 · 읽기 전용"
    : "설정 필요";

  return (
    <header className="sticky top-0 z-40 h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-full w-full max-w-2xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          MiniFeed
        </Link>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          <span className="hidden min-w-0 items-center gap-2 text-xs text-muted-foreground min-[360px]:flex">
            <UserRound aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="max-w-28 truncate sm:max-w-40">{viewerLabel}</span>
          </span>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}

export function AppHeaderFallback() {
  return (
    <header className="h-14 border-b" aria-hidden="true">
      <div className="mx-auto flex h-full w-full max-w-2xl items-center px-4 sm:px-6">
        <span className="text-lg font-bold">MiniFeed</span>
      </div>
    </header>
  );
}
