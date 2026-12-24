import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("a quiz finished with no connection is sent later and suggests practice", async ({ page, context }) => {
  await loginAs(page, "Ayesha");
  await page.getByRole("link", { name: "Quizzes" }).click();
  await page.getByRole("link", { name: "Maths" }).first().click();
  const groups = page.getByRole("group");
  await expect(groups).toHaveCount(6);

  await page.getByRole("button", { name: /Finish/ }).click();
  await expect(page.getByText("Please answer every question.")).toBeVisible();

  const right = ["20", "20", "Rs 400"];
  for (let i = 0; i < 3; i++) await groups.nth(i).getByText(right[i]!, { exact: true }).click();
  for (let i = 3; i < 6; i++) await groups.nth(i).getByRole("radio").nth(1).check();

  await context.setOffline(true);
  await page.getByRole("button", { name: /Finish/ }).click();
  await expect(page.getByText(/Your answers are safe on this phone/)).toBeVisible();
  await context.setOffline(false);

  await expect(page.getByRole("heading", { name: "You got 3 of 6 right" })).toBeVisible();
  await page.getByRole("link", { name: "All quizzes" }).click();
  await expect(page.getByRole("article").filter({ hasText: "Maths" })).toContainText("Numbers below zero");
});
