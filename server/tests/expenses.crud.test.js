const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Expense = require("../src/models/Expense");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Expense.deleteMany({});
});

describe("expense CRUD", () => {
  test("creates an expense", async () => {
    const res = await request(app).post("/api/expenses").send({
      title: "Groceries",
      amount: "12.50",
      category: "Food",
      date: "2026-12-18",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: "Groceries",
      amount: 12.5,
      category: "Food",
    });
    expect(res.body._id).toBeDefined();
  });

  test("lists created expenses", async () => {
    await Expense.create([
      { title: "Rent", amount: 1200, category: "Rent" },
      { title: "Lunch", amount: 15, category: "Food" },
    ]);

    const res = await request(app).get("/api/expenses");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((expense) => expense.title)).toEqual(
      expect.arrayContaining(["Rent", "Lunch"])
    );
  });

  test("filters expenses by category", async () => {
    await Expense.create([
      { title: "Lunch", amount: 15, category: "Food" },
      { title: "Groceries", amount: 50, category: "Food" },
      { title: "Bus", amount: 5, category: "Transport" },
    ]);

    const res = await request(app).get("/api/expenses?category=Food");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.every((expense) => expense.category === "Food")).toBe(true);
  });

  test("filters expenses by inclusive from and full-day to dates", async () => {
    await Expense.create([
      { title: "Before range", amount: 5, category: "Food", date: new Date("2026-12-17T23:59:59.999Z") },
      { title: "Start of range", amount: 10, category: "Food", date: new Date("2026-12-18T00:00:00.000Z") },
      { title: "End of range", amount: 15, category: "Food", date: new Date("2026-12-19T23:59:59.999Z") },
      { title: "After range", amount: 20, category: "Food", date: new Date("2026-12-20T00:00:00.000Z") },
    ]);

    const res = await request(app).get("/api/expenses?from=2026-12-18&to=2026-12-19");

    expect(res.status).toBe(200);
    expect(res.body.map((expense) => expense.title)).toEqual(
      expect.arrayContaining(["Start of range", "End of range"])
    );
    expect(res.body).toHaveLength(2);
  });

  test.each([
    ["from", "2026-02-30"],
    ["to", "not-a-date"],
  ])("rejects invalid %s date", async (parameter, value) => {
    const res = await request(app).get(`/api/expenses?${parameter}=${value}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain(`Invalid ${parameter} date`);
  });

  test("updates an expense", async () => {
    const expense = await Expense.create({
      title: "Train",
      amount: 5,
      category: "Transport",
    });

    const res = await request(app).put(`/api/expenses/${expense._id}`).send({
      title: "Train pass",
      amount: "25.75",
      category: "Transport",
      date: "2026-12-18",
    });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      _id: expense._id.toString(),
      title: "Train pass",
      amount: 25.75,
      category: "Transport",
    });
  });

  test("returns 404 when updating a valid non-existent id", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const res = await request(app).put(`/api/expenses/${missingId}`).send({
      title: "Missing",
      amount: 10,
      category: "Other",
    });

    expect(res.status).toBe(404);
  });

  test("deletes an expense", async () => {
    const expense = await Expense.create({
      title: "Medicine",
      amount: 18,
      category: "Health",
    });

    const deleteRes = await request(app).delete(`/api/expenses/${expense._id}`);

    expect(deleteRes.status).toBe(204);
    expect(await Expense.findById(expense._id)).toBeNull();
  });

  test("returns 404 when deleting a valid non-existent id", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const res = await request(app).delete(`/api/expenses/${missingId}`);

    expect(res.status).toBe(404);
  });
});
