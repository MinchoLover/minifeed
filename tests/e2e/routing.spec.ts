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

test("missing Spring API configuration renders setup guidance", async ({
  page,
}) => {
  test.skip(
    Boolean(process.env.MINIFEED_API_URL),
    "Only applies when MINIFEED_API_URL is missing.",
  );

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "백엔드 연결이 필요합니다" }),
  ).toBeVisible();
  await expect(page.getByText("MINIFEED_API_URL")).toBeVisible();
});

test("an unavailable Spring API renders a retryable error", async ({
  page,
}) => {
  test.skip(
    !process.env.MINIFEED_API_URL || process.env.E2E_SPRING_READY === "1",
    "Only applies when the Spring API URL is configured but the API is stopped.",
  );

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "피드를 불러오지 못했습니다" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "다시 시도" })).toBeVisible();
});
