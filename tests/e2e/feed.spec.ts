import { expect, test } from "@playwright/test";

test.describe("feed", () => {
  test.skip(
    process.env.E2E_SPRING_READY !== "1",
    "Requires the Spring Boot MiniFeed API and PostgreSQL seed.",
  );

  test("shows a 10-item page and loads unique posts through Next.js", async ({
    page,
  }) => {
    const directSpringRequests: string[] = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("request", (request) => {
      if (request.url().startsWith("http://127.0.0.1:8080")) {
        directSpringRequests.push(request.url());
      }
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "최신 피드" })).toBeVisible();

    const cards = page.getByTestId("feed-post");
    await expect(cards).toHaveCount(10);

    await page.getByRole("button", { name: "더 보기" }).click();
    await expect.poll(() => cards.count()).toBeGreaterThan(10);

    const ids = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("data-post-id")),
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(directSpringRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("keeps the feed usable at a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByTestId("feed-post").first()).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "본문으로 건너뛰기" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
  });

  test("navigates from a feed card to a local-image detail without direct Spring traffic", async ({
    page,
  }) => {
    const directSpringRequests: string[] = [];

    page.on("request", (request) => {
      if (/^http:\/\/(?:127\.0\.0\.1|localhost):8080/.test(request.url())) {
        directSpringRequests.push(request.url());
      }
    });

    await page.goto("/");

    const firstCard = page.getByTestId("feed-post").first();
    const postId = await firstCard.getAttribute("data-post-id");
    expect(postId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );

    await firstCard.locator('a[href^="/posts/"]').first().click();
    await expect(page).toHaveURL(new RegExp(`/posts/${postId}$`));
    await expect(
      page.getByRole("heading", { name: /의 게시물$/ }),
    ).toBeVisible();

    const optimizedImageSrc = await page.locator("main article img").getAttribute("src");
    expect(optimizedImageSrc).not.toBeNull();
    const imageRequest = new URL(optimizedImageSrc!, page.url());
    expect(imageRequest.searchParams.get("url")).toMatch(/^\/posts\/.+\.jpg$/);
    expect(directSpringRequests).toEqual([]);
  });
});
