import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("anyone can follow a path from class 8 to a job", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /career paths/ }).click();
  for (const step of [/^Matric Science with Biology/, /^FSc Pre-Medical/, /^Medicine/, /^Doctor/]) await page.getByRole("link", { name: step }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Doctor" })).toBeVisible();
});

test("a class 10 student sees the choices after class 10 first", async ({ page }) => {
  await loginAs(page, "Bilal");
  await page.getByRole("link", { name: "Careers" }).click();
  await expect(page.getByRole("link", { name: /Diploma of Associate Engineer/ })).toBeVisible();
});
