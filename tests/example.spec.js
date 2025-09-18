import { test, expect } from "@playwright/test";

const BASE_URL = "http://localhost:3000"; // change if needed

// 1. /api/companies/count
test.describe("GET /api/companies/count", () => {
  test("returns total number of companies with no filters", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/count`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("total");
    expect(typeof body.total).toBe("number");
    expect(body.total).toBeGreaterThan(0);
  });

  test("returns smaller number when filtering by name", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/count?name=Microsoft`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.total).toBeLessThanOrEqual(1); // Microsoft usually unique
  });

  test("returns 0 for non-existing company", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/count?name=DoesNotExistXYZ`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.total).toBe(0);
  });
});

// 2. /api/companies/top-paid
test.describe('GET /api/companies/top-paid', () => {
  
  test('returns max 5 items by default', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/top-paid`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeLessThanOrEqual(5);
  });

  test('returns companies sorted by salaryBand.base desc', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/top-paid`);
    const body = await res.json();

    const salaries = body.items.map(c => (c.salaryBand && c.salaryBand.base) || 0);
    const sorted = [...salaries].sort((a, b) => b - a);

    expect(salaries).toEqual(sorted);
  });

  test('respects limit parameter', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/top-paid?limit=10`);
    const body = await res.json();

    expect(body.items.length).toBeLessThanOrEqual(10);
  });
});

// 3. /api/companies/by-skill/:skill
test.describe("GET /api/companies/by-skill/:skill", () => {
  test("returns companies that include the skill", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/by-skill/DSA`);
    const body = await res.json();
    expect(Array.isArray(body.items)).toBeTruthy();
    body.items.forEach(c => {
      expect(c.hiringCriteria.skills.join(" ").toLowerCase()).toContain("dsa");
    });
  });

  test("works case-insensitively", async ({ request }) => {
    const res1 = await request.get(`${BASE_URL}/api/companies/by-skill/DSA`);
    const res2 = await request.get(`${BASE_URL}/api/companies/by-skill/dsa`);
    expect(await res1.json()).toEqual(await res2.json());
  });

  test("returns empty array for non-existing skill", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/by-skill/UnknownSkillXYZ`);
    const body = await res.json();
    expect(body.items.length).toBe(0);
  });
});

// 4. /api/companies/by-location/:location
test.describe("GET /api/companies/by-location/:location", () => {
  test("returns companies in the given location", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/by-location/Hyderabad`);
    const body = await res.json();
    body.items.forEach(c => {
      expect(c.location.toLowerCase()).toBe("hyderabad");
    });
  });

  test("works case-insensitively", async ({ request }) => {
    const res1 = await request.get(`${BASE_URL}/api/companies/by-location/Hyderabad`);
    const res2 = await request.get(`${BASE_URL}/api/companies/by-location/hyderabad`);
    expect(await res1.json()).toEqual(await res2.json());
  });

  test("returns empty array for non-existing location", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/by-location/NowhereCityXYZ`);
    const body = await res.json();
    expect(body.items.length).toBe(0);
  });
});

// 5. /api/companies/headcount-range
test.describe("GET /api/companies/headcount-range", () => {
  test("returns companies with headcount >= min", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/headcount-range?min=1000`);
    const body = await res.json();
    body.items.forEach(c => {
      expect(c.headcount).toBeGreaterThanOrEqual(1000);
    });
  });

  test("returns companies between min and max", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/headcount-range?min=500&max=1000`);
    const body = await res.json();
    body.items.forEach(c => {
      expect(c.headcount).toBeGreaterThanOrEqual(500);
      expect(c.headcount).toBeLessThanOrEqual(1000);
    });
  });

  test("handles invalid input gracefully", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/headcount-range?min=abc`);
    expect([200, 400]).toContain(res.status()); // depending on how you coded it
  });
});

// 6. /api/companies/benefit/:benefit
test.describe("GET /api/companies/benefit/:benefit", () => {
  test("returns companies that provide the given benefit", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/benefit/Insurance`);
    const body = await res.json();
    body.items.forEach(c => {
      expect(c.benefits.join(" ").toLowerCase()).toContain("insurance");
    });
  });

  test("works with partial match", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/benefit/Insurance`);
    const body = await res.json();
    expect(body.items.some(c =>
      c.benefits.some(b => b.toLowerCase().includes("insurance"))
    )).toBeTruthy();
  });

  test("works case-insensitively", async ({ request }) => {
    const res1 = await request.get(`${BASE_URL}/api/companies/benefit/Insurance`);
    const res2 = await request.get(`${BASE_URL}/api/companies/benefit/insurance`);
    expect(await res1.json()).toEqual(await res2.json());
  });

  test("returns empty array if no company offers benefit", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/companies/benefit/DoesNotExistBenefitXYZ`);
    const body = await res.json();
    expect(body.items.length).toBe(0);
  });
});
