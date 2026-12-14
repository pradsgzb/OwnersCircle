import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { dateInIndia } from "../src/domain/model.ts";

test("admin invites an owner, who registers once and updates a persisted listing", async ({
  page,
  browser,
}) => {
  const uid = randomUUID().slice(0, 10);
  const email = `${uid}@example.test`;
  const label = `QA-${uid}`;
  await page.goto("/");
  await page.getByRole("button", { name: "Admin", exact: true }).click();
  await page.getByRole("button", { name: "Invite owner" }).click();
  await page.getByLabel("Flat number", { exact: true }).fill(label);
  await page.getByLabel("Owner email").fill(email);
  await page.getByRole("button", { name: "Generate link" }).click();
  const link = await page.getByLabel("Invitation link", { exact: true }).inputValue();
  const owner = await browser.newPage();
  await owner.goto(link);
  await owner.getByLabel("Full name").fill("Test Owner");
  await owner.getByLabel("Email address").fill(email);
  await owner.getByLabel("Password", { exact: true }).fill("test-only-account-2026");
  await owner.getByRole("button", { name: "Register flat" }).click();
  await owner.getByRole("button", { name: `Edit ${label}` }).click();
  await owner.getByLabel("Rental status").selectOption("ready");
  await owner.getByRole("dialog").getByLabel("Layout").selectOption("3 BHK");
  await owner.getByLabel("Monthly asking rent").fill("36000");
  await owner.getByLabel("Show asking rent").check();
  await owner.getByLabel("Private inventory").fill("Private test fixture");
  await owner.getByRole("button", { name: "Save changes" }).click();
  await expect(owner.getByText("Flat updated.")).toBeVisible();
  await owner.reload();
  await expect(owner.getByText("₹36,000", { exact: false })).toBeVisible();
  await page.reload();
  await page.getByLabel("Search by flat number").fill(label);
  await expect(page.getByText("₹36,000", { exact: false })).toBeVisible();
  await owner.goto(link);
  await expect(owner.getByRole("main").getByRole("alert")).toContainText("already used");
  await owner.close();
});

test("phone layout, search, agenda, targeted referral, close and logout", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Owner", exact: true }).click();
  await expect(page.getByText("Community overview")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByRole("button", { name: "Agenda" }).click();
  await expect(page.getByText("Availability agenda")).toBeVisible();
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByLabel("Search by flat number").fill("a803");
  await page.getByRole("button", { name: "Refer to A-803" }).click();
  await page.getByLabel("Max rent").fill("34567");
  await page.getByLabel("Move-in date").fill(dateInIndia(30));
  await page.getByRole("dialog").getByRole("button", { name: "Share lead" }).click();
  await expect(page.getByText("Lead shared.")).toBeVisible();
  const lead = page.locator(".lead").filter({ hasText: "34,567" }).first();
  await expect(lead).toContainText("Direct");
  await lead.getByRole("button", { name: "Close lead" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Close lead" }).click();
  await expect(page.getByText("Lead closed.")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText("Welcome back")).toBeVisible();
});
