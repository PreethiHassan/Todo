import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const FILTERS = {
  all: "All",
  active: "Active",
  completed: "Completed",
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`);
      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }
      const data = await response.json();
      setTasks(data);
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (event) => {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) {
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        throw new Error("Unable to create task");
      }

      setNewTask("");
      await fetchTasks();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const updateTask = async (taskId, payload) => {
    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Unable to update task");
    }

    return response.json();
  };

  const deleteTask = async (taskId) => {
    const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Unable to delete task");
    }
  };

  const toggleTask = async (task) => {
    setError("");
    try {
      await updateTask(task.id, { completed: !task.completed });
      await fetchTasks();
    } catch (toggleError) {
      setError(toggleError.message);
    }
  };

  const beginEdit = (task) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
  };

  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditingTitle("");
  };

  const saveEdit = async (taskId) => {
    const title = editingTitle.trim();
    if (!title) {
      setError("Task title cannot be empty");
      return;
    }

    setError("");
    try {
      await updateTask(taskId, { title });
      cancelEdit();
      await fetchTasks();
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const removeTask = async (taskId) => {
    setError("");
    try {
      await deleteTask(taskId);
      await fetchTasks();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") {
      return !task.completed;
    }

    if (filter === "completed") {
      return task.completed;
    }

    return true;
  });

  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = totalCount - completedCount;

  return (
    <main className="app">
      <header className="header">
        <h1>Todo App</h1>
        <p className="subtitle">
          Plan your day, stay focused, and finish more.
        </p>
      </header>

      <section className="stats" aria-label="Task statistics">
        <p>
          <strong>{totalCount}</strong> total
        </p>
        <p>
          <strong>{activeCount}</strong> active
        </p>
        <p>
          <strong>{completedCount}</strong> completed
        </p>
      </section>

      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
          placeholder="What do you need to do?"
          aria-label="New task title"
        />
        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add"}
        </button>
      </form>

      <section className="filters" aria-label="Task filters">
        {Object.entries(FILTERS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={filter === key ? "filter active" : "filter"}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </section>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="loading">Loading tasks...</p>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className={task.completed ? "task completed" : "task"}
            >
              <label className="task-main">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task)}
                  aria-label={`Mark ${task.title} as ${task.completed ? "active" : "completed"}`}
                />

                {editingTaskId === task.id ? (
                  <input
                    className="edit-input"
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        saveEdit(task.id);
                      }

                      if (event.key === "Escape") {
                        cancelEdit();
                      }
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="task-title">{task.title}</span>
                )}
              </label>

              <div className="task-actions">
                {editingTaskId === task.id ? (
                  <>
                    <button
                      type="button"
                      className="action save"
                      onClick={() => saveEdit(task.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="action"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="action"
                      onClick={() => beginEdit(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="action danger"
                      onClick={() => removeTask(task.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
                <small>{new Date(task.created_at).toLocaleDateString()}</small>
              </div>
            </li>
          ))}
          {visibleTasks.length === 0 && (
            <li className="empty-state">
              No tasks in this view. Add one above.
            </li>
          )}
        </ul>
      )}
    </main>
  );
}

export default App;
