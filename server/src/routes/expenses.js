const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const router = express.Router();
const { CATEGORIES } = Expense;

// Validate request body before touching the database.
function validate(body = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) body = {};
  const errors = [];
  const title = typeof body.title === "string" ? body.title.trim() : "";
  let amount;
  if (typeof body.amount === "number") {
    amount = body.amount;
  } else if (typeof body.amount === "string" && /^\d+(?:\.\d+)?$/.test(body.amount)) {
    amount = Number(body.amount);
  } else {
    amount = NaN;
  }
  if (!title) errors.push("Title is required");
  else if (title.length > 80) errors.push("Title must be 80 characters or fewer");
  if (!Number.isFinite(amount) || amount < 0.01) errors.push("Amount must be a real number of at least 0.01");
  if (body.category && !CATEGORIES.includes(body.category)) errors.push("Category is not valid");
  if (body.date && Number.isNaN(Date.parse(body.date))) errors.push("Date is not valid");
  return { errors, data: { title, amount, category: body.category || "Other", date: body.date || Date.now() } };
}

// Reject malformed ids early (400) instead of letting Mongoose throw a CastError.
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: "Invalid expense id" });
  next();
});

router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const dateRange = {};
    for (const key of ["from", "to"]) {
      if (req.query[key] === undefined) continue;
      const value = req.query[key];
      if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) ||
        new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) !== value
      ) {
        return res.status(400).json({ error: `Invalid ${key} date. Expected YYYY-MM-DD` });
      }
      const date = new Date(`${value}T00:00:00.000Z`);
      dateRange[key === "from" ? "$gte" : "$lt"] =
        key === "to" ? new Date(date.getTime() + 24 * 60 * 60 * 1000) : date;
    }
    if (Object.keys(dateRange).length) filter.date = dateRange;
    res.json(await Expense.find(filter).sort({ date: -1 }));
  } catch (e) { next(e); }
});

router.get("/summary", async (req, res, next) => {
  try {
    const byCategory = await Expense.aggregate([
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    const total = byCategory.reduce((sum, c) => sum + c.total, 0);
    res.json({ total, byCategory: byCategory.map((c) => ({ category: c._id, total: c.total, count: c.count })) });
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  const { errors, data } = validate(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(". "), errors });
  try { res.status(201).json(await Expense.create(data)); } catch (e) { next(e); }
});

router.put("/:id", async (req, res, next) => {
  const { errors, data } = validate(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(". "), errors });
  try {
    const updated = await Expense.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "Expense not found" });
    res.json(updated);
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Expense not found" });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;
