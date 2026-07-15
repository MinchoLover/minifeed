import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const SEEDED_POST_ID = "10000000-0000-4000-8000-000000000001";

function providerConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase E2E environment variables are missing.");
  }

  return { url, key };
}

function anonymousClient() {
  const { url, key } = providerConfig();

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

test.describe("comment workflow", () => {
  test.skip(
    process.env.E2E_SUPABASE_READY !== "1",
    "Requires Anonymous Sign-Ins plus the MiniFeed migration and seed.",
  );

  test("creates, persists, and deletes the current user's comment", async ({
    page,
  }) => {
    const body = `e2e-own-${Date.now()}`;

    await page.goto(`/posts/${SEEDED_POST_ID}`);
    await page.getByLabel("댓글 작성").getByRole("textbox").fill("   ");
    await page.getByRole("button", { name: "등록" }).click();
    await expect(page.getByRole("alert")).toContainText("공백만 있는 댓글");

    await page.getByLabel("댓글 작성").getByRole("textbox").fill(body);
    await page.getByRole("button", { name: "등록" }).click();

    const comment = page.getByTestId("comment").filter({ hasText: body });
    await expect(comment).toBeVisible();
    await expect(comment.getByRole("button", { name: "댓글 삭제" })).toBeVisible();

    await page.reload();
    const persisted = page.getByTestId("comment").filter({ hasText: body });
    await expect(persisted).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await persisted.getByRole("button", { name: "댓글 삭제" }).click();
    await expect(persisted).toHaveCount(0);

    await page.reload();
    await expect(page.getByTestId("comment").filter({ hasText: body })).toHaveCount(
      0,
    );
  });

  test("hides delete UI and RLS rejects another user's delete", async ({
    page,
  }) => {
    const owner = anonymousClient();
    const otherUser = anonymousClient();
    const body = `e2e-rls-${Date.now()}`;

    const ownerAuth = await owner.auth.signInAnonymously();
    const otherAuth = await otherUser.auth.signInAnonymously();
    expect(ownerAuth.error).toBeNull();
    expect(otherAuth.error).toBeNull();

    const { data: inserted, error: insertError } = await owner
      .from("comments")
      .insert({ post_id: SEEDED_POST_ID, body })
      .select("id")
      .single();
    expect(insertError).toBeNull();
    expect(inserted?.id).toBeTruthy();

    try {
      await page.goto(`/posts/${SEEDED_POST_ID}`);
      const comment = page.getByTestId("comment").filter({ hasText: body });
      await expect(comment).toBeVisible();
      await expect(
        comment.getByRole("button", { name: "댓글 삭제" }),
      ).toHaveCount(0);

      const { data: deleted, error: deleteError } = await otherUser
        .from("comments")
        .delete()
        .eq("id", inserted!.id)
        .select("id");
      expect(deleteError).toBeNull();
      expect(deleted).toEqual([]);

      const { data: stillPresent } = await owner
        .from("comments")
        .select("id")
        .eq("id", inserted!.id)
        .single();
      expect(stillPresent?.id).toBe(inserted!.id);
    } finally {
      await owner.from("comments").delete().eq("id", inserted!.id);
    }
  });
});
