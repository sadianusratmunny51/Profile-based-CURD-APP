const pool = require("../config/db");

async function createTask(title, description, status, userId) {
  const [result] = await pool.query(
    "INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)",
    [title, description, status, userId]
  );
  return result.insertId;
}

async function getTasksByUser(userId) {
  const [rows] = await pool.query("SELECT * FROM tasks WHERE user_id = ?", [userId]);
  return rows;
}

async function getAllTasks() {
  const [rows] = await pool.query("SELECT * FROM tasks");
  return rows;
}

async function updateTask(taskId, title, description, status, userId, role) {
  if (role === "admin") {
    await pool.query(
      "UPDATE tasks SET title=?, description=?, status=? WHERE id=?",
      [title, description, status, taskId]
    );
  } else {
    await pool.query(
      "UPDATE tasks SET title=?, description=?, status=? WHERE id=? AND user_id=?",
      [title, description, status, taskId, userId]
    );
  }
}

async function deleteTask(taskId, userId, role) {
  if (role === "admin") {
    await pool.query("DELETE FROM tasks WHERE id=?", [taskId]);
  } else {
    await pool.query("DELETE FROM tasks WHERE id=? AND user_id=?", [taskId, userId]);
  }
}

module.exports = { createTask, getTasksByUser, getAllTasks, updateTask, deleteTask };
