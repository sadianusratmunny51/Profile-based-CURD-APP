const Task = require("../models/taskModel");

// Create Task
async function createTask(req, res) {
  const { title, description, status } = req.body;
  const userId = req.user.id;

  if (!title) return res.status(400).json({ message: "Title is required" });

  // Validate status
  const validStatuses = process.env.VALID_TASK_STATUSES.split(",");
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  const taskId = await Task.createTask(
    title,
    description || "",
    status || "To Do",
    userId
  );
  res.status(201).json({ message: "Task created", taskId });
}

// Update Task
async function updateTask(req, res) {
  const { id } = req.params;
  const { title, description, status } = req.body;

  // Validate status
  const validStatuses = process.env.VALID_TASK_STATUSES.split(",");
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  const updatedTask = await Task.updateTask(
    id,
    { title, description, status },
    req.user.id,
    req.user.role
  );

  if (!updatedTask) {
    return res
      .status(404)
      .json({ message: "Task not found or you are not allowed to update it" });
  }

  res.json({ message: "Task updated successfully", task: updatedTask });
}

// Get Tasks
async function getTasks(req, res) {
  let tasks;
  if (req.user.role === "admin") {
    tasks = await Task.getAllTasks();
  } else {
    tasks = await Task.getTasksByUser(req.user.id);
  }

  //  Filtering by status 
  if (req.query.status) {
    tasks = tasks.filter((t) => t.status === req.query.status);
  }

  //  Searching by title 
  if (req.query.searchTitle) {
    tasks = tasks.filter((t) =>
      t.title.toLowerCase().includes(req.query.searchTitle.toLowerCase())
    );
  }

  //  Custom Sorting
  if (req.query.sortOrder) {
    const orderArray = req.query.sortOrder.split(",").map((s) => s.trim());
    const priorityMap = {};
    orderArray.forEach((status, index) => {
      priorityMap[status] = index + 1;
    });

    tasks.sort((a, b) => {
      const priorityA = priorityMap[a.status] || 999;
      const priorityB = priorityMap[b.status] || 999;
      return priorityA - priorityB;
    });
  }

  res.json(tasks);
}

// Delete Task
async function deleteTask(req, res) {
  const { id } = req.params;
  const deleted = await Task.deleteTask(id, req.user.id, req.user.role);

  if (!deleted) {
    return res
      .status(404)
      .json({ message: "Task not found or you are not allowed to delete it" });
  }

  res.json({ message: "Task deleted successfully" });
}

module.exports = { createTask, getTasks, updateTask, deleteTask };
