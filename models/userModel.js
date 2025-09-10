const pool = require("../config/db");

async function createUser(username, email, hashedPassword, role = "user") {
  const [result] = await pool.query(
    "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
    [username, email, hashedPassword, role]
  );
  return result.insertId;
}

async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
}
async function updateUserPassword(userId, hashedPassword) {
  const [result] = await pool.query(
    "UPDATE users SET password = ? WHERE id = ?",
    [hashedPassword, userId]
  );
  return result.affectedRows;
}


async function findUserByUsername(username) {
  const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
  return rows[0];
}

module.exports = { createUser, findUserByEmail, findUserByUsername, updateUserPassword };

// module.exports = { createUser, findUserByEmail, updateUserPassword };


// module.exports = { createUser, findUserByEmail };
