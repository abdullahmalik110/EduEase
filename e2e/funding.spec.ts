import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("a student applies, an admin decides, and the student sees the reason", async ({ page }) => {
  await loginAs(page, "Ayesha");
  await page.getByRole("link", { name: "Funding" }).click();

  await page.getByRole("link", { name: /Girls in Science/ }).click();
  await expect(page.getByRole("heading", { name: "Why you cannot apply now" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Class 9 or above" })).toContainText("Not met");
  await expect(page.getByRole("button", { name: "Send my application" })).toHaveCount(0);

  await page.getByRole("link", { name: "All schemes" }).click();
  await page.getByRole("link", { name: /Merit Scholarship/ }).click();
  await page.getByRole("textbox").fill("I want to buy science books.");
  await page.getByRole("button", { name: "Send my application" }).click();
  await expect(page.getByRole("status")).toContainText("Your application is sent");
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Imran");
  await page.getByRole("link", { name: "Applications" }).click();
  await page.getByRole("link", { name: /Ayesha Khan/ }).click();
  await expect(page.getByText("I want to buy science books.")).toBeVisible();
  await page.getByRole("textbox").fill("Strong and steady results.");
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByRole("status")).toContainText("saved and logged");
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Ayesha");
  await page.getByRole("link", { name: "Funding" }).click();
  await page.getByRole("link", { name: /Merit Scholarship/ }).click();
  await expect(page.getByText("Strong and steady results.")).toBeVisible();
});
