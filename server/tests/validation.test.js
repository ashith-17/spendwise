// These tests cover validation paths that return before any database call,
// so they run without MongoDB. See README for manual DB workflow checks.
const request = require("supertest");
const app = require("../src/app");

describe("POST /api/expenses validation", () => {
  test("rejects empty body", async () => {
    const res = await request(app).post("/api/expenses").send({});
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain("Title is required");
  });
  test("rejects negative amount", async () => {
    const res = await request(app).post("/api/expenses").send({ title: "Tea", amount: -5 });
    expect(res.status).toBe(400);
  });
  test("rejects unknown category", async () => {
    const res = await request(app).post("/api/expenses").send({ title: "Tea", amount: 5, category: "Space" });
    expect(res.status).toBe(400);
  });
});

describe("id and route handling", () => {
  test("malformed id returns 400", async () => {
    const res = await request(app).delete("/api/expenses/not-an-id");
    expect(res.status).toBe(400);
  });
  test("unknown route returns 404", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
  });
  test("invalid JSON returns 400", async () => {
    const res = await request(app).post("/api/expenses").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
  });
});
describe("amount must be a real number of at least 0.01", () => {
  const post = (amount) =>
    request(app).post("/api/expenses").send({ title: "Tea", amount });

  test("rejects boolean amount", async () => {
    expect((await post(true)).status).toBe(400);
  });
  test("rejects array amount", async () => {
    expect((await post([5])).status).toBe(400);
  });
  test("rejects hex string amount", async () => {
    expect((await post("0x10")).status).toBe(400);
  });
  test("rejects amount below 0.01 with 400, not 500", async () => {
    expect((await post(0.001)).status).toBe(400);
  });
});