// Script để kiểm tra tên các bảng trong database
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USERNAME,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  ssl: !!process.env.POSTGRES_SSL,
});

async function checkTables() {
  const client = await pool.connect();
  try {
    const result = await client.query(`
            SELECT table_name FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
    console.log("Các bảng trong database:");
    result.rows.forEach((row) =>
      console.log(" -", row.table_name)
    );
  } catch (error) {
    console.error("Lỗi:", error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkTables();
