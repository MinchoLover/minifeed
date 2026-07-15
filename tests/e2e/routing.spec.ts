import { expect, test } from "@playwright/test";

test("an invalid post identifier renders the 404 state", async ({ page }) => {
  await page.goto("/posts/not-a-valid-uuid", {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.getByRole("heading", { name: "게시물을 찾을 수 없습니다" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "피드로 돌아가기" })).toBeVisible();
});

test("an unavailable Supabase schema renders a retryable error", async ({
  page,
}) => {
  test.skip(
    process.env.E2E_SUPABASE_READY === "1",
    "Only applies before the provider schema is installed.",
  );

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "피드를 불러오지 못했습니다" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "다시 시도" })).toBeVisible();
});
