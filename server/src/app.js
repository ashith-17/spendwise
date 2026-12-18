const express = require("express");
const cors = require("cors");
const expenses = require("./routes/expenses");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/expenses", expenses);

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body is not valid JSON" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

module.exports = app;
