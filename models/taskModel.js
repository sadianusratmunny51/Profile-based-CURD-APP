const pool = require("../config/db");

async function createTask(title, description, status, userId) {
  const [result] = await pool.query(
    "INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)",
    [title, description, status, userId]
  );
  const [rows] = await pool.query("SELECT * FROM tasks WHERE id=?", [result.insertId]);
  return rows[0]; // return the created task
}

async function getTasksByUser(userId) {
  const [rows] = await pool.query("SELECT * FROM tasks WHERE user_id = ?", [userId]);
  return rows;
}

async function getAllTasks() {
  const [rows] = await pool.query("SELECT * FROM tasks");
  return rows;
}

async function updateTask(taskId, data, userId, role) {
  const { title, description, status } = data;

  let query, params;
  if (role === "admin") {
    query = "UPDATE tasks SET title=?, description=?, status=? WHERE id=?";
    params = [title, description, status, taskId];
  } else {
    query = "UPDATE tasks SET title=?, description=?, status=? WHERE id=? AND user_id=?";
    params = [title, description, status, taskId, userId];
  }

  const [result] = await pool.query(query, params);

  if (result.affectedRows === 0) return null; // no update happened

  const [rows] = await pool.query("SELECT * FROM tasks WHERE id=?", [taskId]);
  return rows[0];
}

async function deleteTask(taskId, userId, role) {
  let query, params;
  if (role === "admin") {
    query = "DELETE FROM tasks WHERE id=?";
    params = [taskId];
  } else {
    query = "DELETE FROM tasks WHERE id=? AND user_id=?";
    params = [taskId, userId];
  }

  const [result] = await pool.query(query, params);
  return result.affectedRows > 0; // return true if deleted
}

module.exports = { createTask, getTasksByUser, getAllTasks, updateTask, deleteTask };
