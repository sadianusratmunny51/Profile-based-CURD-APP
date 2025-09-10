const pool = require("./config/db"); // adjust path if needed

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ MySQL is connected!");
    connection.release();
  } catch (err) {
    console.error("❌ MySQL connection failed:", err.message);
  }
}

testConnection();
