import { expect, test } from "@playwright/test";

test("live APIs fail closed in the credential-free preview", async ({ request }) => {
  for (const route of ["/api/applications", "/api/applications/track", "/api/applications/verify"]) {
    const response = await request.post(route, { data: {} });
    expect(response.status(), route).toBe(503);
    expect(response.headers()["cache-control"]).toBe("no-store");
  }
  for (const route of ["/api/admissions/fse", "/api/admin/applications", "/api/admin/admissions"]) {
    expect((await request.get(route)).status(), route).toBe(503);
  }
});
