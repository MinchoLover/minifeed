import { expect, test } from "@playwright/test";

const SEEDED_POST_ID = "10000000-0000-4000-8000-000000000001";

test.describe("read-only comments", () => {
  test.skip(
    process.env.E2E_SPRING_READY !== "1",
    "Requires the Spring Boot MiniFeed API and PostgreSQL seed.",
  );

  test("renders comment reads without create or delete controls", async ({ page }) => {
    await page.goto(`/posts/${SEEDED_POST_ID}`);

    await expect(
      page.getByText("댓글 작성 기능은 백엔드 인증 구현 후 제공됩니다."),
    ).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "댓글 삭제" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /^댓글 \d+개$/ }),
    ).toBeVisible();
  });

  test("keeps delete unavailable even when the API reports ownership", async ({
    page,
  }) => {
    await page.goto(`/posts/${SEEDED_POST_ID}`);

    await expect(
      page.getByRole("button", { name: "댓글 삭제" }),
    ).toHaveCount(
      0,
    );
  });
});
