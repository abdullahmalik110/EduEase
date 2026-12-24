import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("the assistant answers without a key, and a person replies when asked", async ({ page }) => {
  await loginAs(page, "Ayesha");
  await page.getByRole("link", { name: "Help" }).click();
  await page.getByLabel(/Your question/).fill("How do I get a scholarship?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/Open Funding to see/)).toBeVisible();
  await expect(page.getByText("Automatic reply")).toBeVisible();

  await page.getByLabel("Your message").fill("My maths mark looks wrong.");
  await page.getByRole("button", { name: "Send to a person" }).click();
  await expect(page.getByText("Waiting for a reply")).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Imran");
  await page.getByRole("link", { name: "Help" }).click();
  await page.getByLabel("Your reply").fill("We are checking it with your school.");
  await page.getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByRole("status")).toContainText("Your reply is sent");
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Ayesha");
  await page.getByRole("link", { name: "Help" }).click();
  await expect(page.getByText("We are checking it with your school.")).toBeVisible();
});
