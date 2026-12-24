import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("a teacher uploads a result and the student sees it as waiting", async ({ page }) => {
  await loginAs(page, "Sana");
  await page.getByRole("link", { name: /Ayesha Khan/ }).click();
  await page.getByText("Add a result").click();
  await page.getByRole("combobox", { name: "Subject" }).selectOption({ label: "Maths" });
  await page.getByRole("combobox", { name: "Term" }).selectOption("3");
  await page.getByRole("spinbutton", { name: "Marks" }).fill("66");
  await page.getByRole("button", { name: "Send to be checked" }).first().click();
  await expect(page.getByRole("status")).toContainText("Result sent");
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Ayesha");
  await expect(page.getByText("78%").first()).toBeVisible();
  await page.getByText(/All results/).click();
  await expect(page.getByRole("listitem").filter({ hasText: "66/100" })).toContainText("Waiting for check");
});
