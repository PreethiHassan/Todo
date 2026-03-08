import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { ensureDatabaseExists, query } from "./db.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

const initializeDatabase = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    ALTER TABLE tasks
    ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT FALSE;
  `);
};

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/tasks", async (req, res) => {
  try {
    const result = await query(
      "SELECT id, title, completed, created_at FROM tasks ORDER BY completed ASC, id DESC",
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

app.post("/api/tasks", async (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== "string") {
    return res.status(400).json({ error: "Title is required" });
  }

  try {
    const result = await query(
      "INSERT INTO tasks(title) VALUES($1) RETURNING id, title, completed, created_at",
      [title.trim()],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to create task" });
  }
});

app.patch("/api/tasks/:id", async (req, res) => {
  const taskId = Number.parseInt(req.params.id, 10);
  const { title, completed } = req.body;

  if (Number.isNaN(taskId)) {
    return res.status(400).json({ error: "Invalid task id" });
  }

  if (title === undefined && completed === undefined) {
    return res.status(400).json({ error: "Provide title or completed" });
  }

  const normalizedTitle = typeof title === "string" ? title.trim() : undefined;

  if (title !== undefined && !normalizedTitle) {
    return res.status(400).json({ error: "Title cannot be empty" });
  }

  if (completed !== undefined && typeof completed !== "boolean") {
    return res.status(400).json({ error: "Completed must be true or false" });
  }

  try {
    const result = await query(
      `
      UPDATE tasks
      SET
        title = COALESCE($1, title),
        completed = COALESCE($2, completed)
      WHERE id = $3
      RETURNING id, title, completed, created_at
      `,
      [normalizedTitle, completed, taskId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  const taskId = Number.parseInt(req.params.id, 10);

  if (Number.isNaN(taskId)) {
    return res.status(400).json({ error: "Invalid task id" });
  }

  try {
    const result = await query("DELETE FROM tasks WHERE id = $1 RETURNING id", [
      taskId,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

const startServer = async () => {
  try {
    await ensureDatabaseExists();
    await initializeDatabase();
    app.listen(port, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  }
};

startServer();
