import { expect, test } from "@playwright/test";
import { domains } from "../config/domains.config";
import { fieldsForStep } from "../schemas/application";
import { info } from "../config/information.config";
import { modules } from "../config/dashboard.config";
import { authRoutes } from "../config/navigation.config";

test("public pages, five domain routes, five application routes, and dashboard navigation", async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  for (const route of [
    "",
    "track",
    "apply",
    "domains",
    ...authRoutes,
    ...Object.keys(info),
  ]) {
    const response = await request.get("/" + route);
    expect(response.status(), route).toBe(200);
  }
  for (const domain of domains) {
    await page.goto("/domains/" + domain.code);
    await expect(
      page.getByRole("heading", { name: domain.name, exact: true }),
    ).toBeVisible();
    await expect(page.locator(".curriculum > div")).toHaveCount(
      domain.curriculum.length,
    );
    await page.getByRole("link", { name: "Try the demo application" }).click();
    await expect(page).toHaveURL("/apply/" + domain.code);
    await expect(
      page.getByRole("heading", { name: /Step 1 of 7/ }),
    ).toBeVisible();
  }
  await page.goto("/dashboard");
  const sidebar = page.getByRole("navigation", { name: "Applicant workspace" });
  for (const [slug, label] of modules) {
    await sidebar.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(slug ? "/dashboard/" + slug : "/dashboard");
    await expect(
      sidebar.getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("aria-current", "page");
  }
  for (const route of [
    "/domains/missing",
    "/apply/missing",
    "/dashboard/missing",
    "/login/extra",
    "/constructor",
    "/domains/fse/extra",
  ]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
});

test("seven application steps, validation, domain-specific questions, and isolated drafts", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const [domain, other] = domains;
  const continueButton = page.getByRole("button", { name: "Save & continue" });
  await page.goto("/apply/" + domain.code);

  for (let step = 0; step < 5; step++) {
    await expect(
      page.getByRole("heading", {
        name: new RegExp("Step " + (step + 1) + " of 7"),
      }),
    ).toBeVisible();
    for (const field of fieldsForStep(step, domain)) {
      const input = page.getByLabel(field.name, { exact: false }).first();
      if (field.optional) continue;
      if (field.choices) {
        await input.selectOption(field.choices[0]);
        continue;
      }
      const example =
        field.type === "email"
          ? "demo@example.com"
          : field.type === "tel"
            ? "+91 12345 67890"
            : field.name === "Graduation year"
              ? "2027"
              : field.type === "number"
                ? "2.5"
                : "Fictional sample";
      await input.fill(example);
    }
    if (step === 0) {
      await page.getByLabel(/Mobile number/).fill("invalid");
      await continueButton.click();
      await expect(page.locator("form").getByRole("alert")).toContainText("phone number");
      await page.getByLabel(/Mobile number/).fill("+91 12345 67890");
    }
    if (step === 3)
      await expect(page.locator("textarea")).toHaveCount(
        domain.questions.length,
      );
    await continueButton.click();
  }
  await expect(
    page.getByRole("heading", { name: /Step 6 of 7/ }),
  ).toBeVisible();
  await continueButton.click();
  await expect(page.locator("form").getByRole("alert")).toContainText("resume");
  await page.getByRole("button", { name: "Use demo document" }).click();
  await continueButton.click();
  await expect(
    page.getByRole("heading", { name: /Step 7 of 7/ }),
  ).toBeVisible();
  await page.goto("/apply/" + other.code);
  await page.getByLabel(/Full name/).fill("Other fictional applicant");
  await page.goto("/apply/" + domain.code);
  await expect(
    page.getByRole("heading", { name: /Step 7 of 7/ }),
  ).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit demo application" }).click();
  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByText("Demo submission saved")).toBeVisible();
  await page.goto("/apply/" + domain.code);
  await expect(
    page.getByRole("heading", { name: "Demo application saved" }),
  ).toBeVisible();
  await page.goto("/apply/" + other.code);
  await expect(page.getByLabel(/Full name/)).toHaveValue(
    "Other fictional applicant",
  );
});

for (const width of [390, 820, 1440]) {
  test(
    "responsive layout and browser errors at " + width + "px",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(response.url());
      });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: /CodeXa Internships/ }),
      ).toBeVisible();
      const logo = page.getByRole("img", { name: "CodeXa Agency" }).first();
      await expect(logo).toBeVisible();
      await expect
        .poll(() =>
          logo.evaluate((element: HTMLImageElement) => element.naturalWidth),
        )
        .toBe(380);
      if (width === 390) {
        const menu = page.getByRole("button", { name: "Menu" });
        await expect(
          page.getByRole("navigation", { name: "Main navigation" }),
        ).toBeHidden();
        await menu.click();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await expect(
          page.getByRole("navigation", { name: "Main navigation" }),
        ).toBeVisible();
        await menu.click();
      }
      for (const route of ["/", "/apply/fse", "/dashboard"]) {
        await page.goto(route);
        await expect(page.locator("main")).toBeVisible();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          route,
        ).toBeLessThanOrEqual(width);
      }
      expect(errors).toEqual([]);
    },
  );
}
