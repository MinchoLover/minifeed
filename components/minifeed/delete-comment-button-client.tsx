"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { DeleteCommentResult } from "@/lib/minifeed/types";

export function DeleteCommentButtonClient({
  action,
}: {
  action: () => Promise<DeleteCommentResult>;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (isPending || !window.confirm("이 댓글을 삭제할까요?")) {
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        const result = await action();

        if (!result.ok) {
          setError(result.message);
          return;
        }

        router.refresh();
      } catch {
        setError("댓글을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <div className="flex shrink-0 flex-col items-end">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        disabled={isPending}
        aria-label="댓글 삭제"
        title="댓글 삭제"
        onClick={handleDelete}
      >
        {isPending ? (
          <LoaderCircle className="animate-spin motion-reduce:animate-none" />
        ) : (
          <Trash2 />
        )}
      </Button>
      {error ? (
        <p className="max-w-48 text-right text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
