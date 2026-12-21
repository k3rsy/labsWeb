import express from "express";
import sensorsRouter from "./routes/sensors.routes.js";
import sensors from "./data/sensors.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Acoustic Watch API is running" });
});

app.use("/api/sensors", sensorsRouter);

// Маршрут із лабораторної №10
app.get("/api/districts", (req, res) => {
  res.json([...new Set(sensors.map((item) => item.district))]);
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.status === 400 && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
