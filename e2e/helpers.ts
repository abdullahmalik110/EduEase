import type { Page } from "@playwright/test";

export async function loginAs(page: Page, name: string) {
  await page.goto("/");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await page.waitForURL(/\/(student|teacher|admin)$/);
}
