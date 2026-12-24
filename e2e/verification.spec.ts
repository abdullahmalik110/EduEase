import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("a new school and teacher register, an admin approves both, and the log shows it", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Your full name").fill("Hamza Test");
  await page.getByLabel("Email").fill("hamza@example.com");
  await page.getByLabel(/^Password/).fill("longenough");
  await page.getByLabel("Your school").selectOption("new");
  await page.getByLabel("School name").fill("Test Valley School");
  await page.getByLabel("Registration number").fill("TEST-1");
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(/An admin is checking your account/)).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();

  await loginAs(page, "Imran");
  for (const [name, reason] of [["Test Valley School", "Found in the register"], ["Hamza Test", "Identity checked"]] as const) {
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
    await card.getByText("Decide", { exact: true }).click();
    await card.getByRole("textbox").fill(reason);
    await card.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByRole("status")).toContainText("saved and logged");
    await expect(page.getByRole("heading", { name })).toHaveCount(0);
  }
  await page.getByRole("link", { name: "Log", exact: true }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Identity checked" })).toContainText("Imran Qureshi (admin)");
  await page.getByRole("button", { name: "Log out" }).click();

  await page.getByLabel("Email").fill("hamza@example.com");
  await page.getByLabel("Password").fill("longenough");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("No students at your school yet.")).toBeVisible();
});
