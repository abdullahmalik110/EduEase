import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("each role is kept out of the other roles' pages", async ({ page }) => {
  for (const [name, home, forbidden] of [
    ["Ayesha", "/student", ["/teacher", "/admin"]],
    ["Sana", "/teacher", ["/student", "/admin"]],
    ["Imran", "/admin", ["/student", "/teacher"]],
  ] as const) {
    await loginAs(page, name);
    await expect(page).toHaveURL(home);
    for (const path of forbidden) {
      await page.goto(path);
      await expect(page).toHaveURL(home);
    }
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page.getByRole("heading", { name: "Try the demo" })).toBeVisible();
  }
  await page.goto("/student");
  await expect(page).toHaveURL("/");
});

test("switches to Urdu, right to left, with nothing off the side of the screen", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "اردو" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("اسکول");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test("a guardian gives permission through the link", async ({ page }) => {
  await loginAs(page, "Bilal");
  await expect(page.getByText("Not given yet")).toBeVisible();
  await page.getByRole("button", { name: "Ask for permission" }).click();
  await page.getByRole("link", { name: "Open the link as the guardian" }).click();
  await page.getByLabel(/Family income/).fill("35,000");
  await page.getByRole("button", { name: "I agree" }).click();
  await expect(page.getByRole("heading", { name: /permission is saved/ })).toBeVisible();
  await page.goto("/student");
  await expect(page.getByText(/^✓?Given$/)).toBeVisible();
});
