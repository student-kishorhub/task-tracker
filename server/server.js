import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

const PORT = process.env.PORT || 4000;
const { DB_USER, DB_PASS, DB_HOST, DB_NAME, JWT_SECRET } = process.env;

if (!DB_USER || !DB_PASS || !DB_HOST || !DB_NAME || !JWT_SECRET) {
  console.error("Missing DB_USER, DB_PASS, DB_HOST, DB_NAME or JWT_SECRET in .env");
  process.exit(1);
}

mongoose
  .connect(`mongodb+srv://${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority`, {
    user: DB_USER,
    pass: DB_PASS,
  })
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
