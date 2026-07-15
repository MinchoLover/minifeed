import { expect, test } from "@playwright/test";

test.describe("feed", () => {
  test.skip(
    process.env.E2E_SUPABASE_READY !== "1",
    "Requires the MiniFeed migration and seed in Supabase.",
  );

  test("shows a newest-first 10-item page and loads unique posts", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "최신 피드" })).toBeVisible();

    const cards = page.getByTestId("feed-post");
    await expect(cards).toHaveCount(10);

    const initialDates = await cards.locator("time").evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("datetime") ?? ""),
    );
    expect(initialDates).toEqual(
      [...initialDates].sort((left, right) => Date.parse(right) - Date.parse(left)),
    );

    await page.getByRole("button", { name: "더 보기" }).click();
    await expect.poll(() => cards.count()).toBeGreaterThan(10);

    const ids = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("data-post-id")),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("keeps the feed usable at a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByTestId("feed-post").first()).toBeVisible();
    await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
  });
});
