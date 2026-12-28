import { expect, test } from "@playwright/test";

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  // A random far-off hour and a unique note keep repeated runs independent.
  const day = new Date(Date.now() + (30 + Math.floor(Math.random() * 3000)) * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const note = `e2e ${crypto.randomUUID()}`;

  // Logged out, so the middleware sends us to the login page.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByLabel("Equipment").selectOption({ label: "Safety Goggles (20 in total)" });
  await page.getByLabel("Units").fill("1");
  await page.getByLabel("Start").fill(`${day}T09:00`);
  await page.getByLabel("Return").fill(`${day}T10:00`);
  await page.getByLabel("Note").fill(note);
  await page.getByRole("button", { name: "Book equipment" }).click();
  await expect(page.getByText("Booking requested.")).toBeVisible();

  // After a reload the row can only come from the API, not from the optimistic update.
  await page.reload();
  const booking = page.getByRole("listitem").filter({ hasText: note });
  await expect(booking).toContainText("Safety Goggles");
  await expect(booking).toContainText("pending");
});
