// Script để tạo bảng flashcard_study_history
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

async function createTable() {
  const client = await pool.connect();
  try {
    // Kiểm tra xem bảng đã tồn tại chưa
    const checkResult = await client.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables
                WHERE table_schema = 'public'
                AND table_name = 'flashcard_study_history'
            );
        `);

    if (checkResult.rows[0].exists) {
      console.log(
        "Bảng flashcard_study_history đã tồn tại!"
      );
      return;
    }

    // Tạo bảng
    await client.query(`
            CREATE TABLE flashcard_study_history (
                id SERIAL PRIMARY KEY,
                "userId" UUID NOT NULL,
                "deckId" INTEGER NOT NULL,
                "cardsStudied" INTEGER DEFAULT 0,
                "timeSpent" INTEGER DEFAULT 0,
                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_user FOREIGN KEY ("userId") REFERENCES "user"(id) ON DELETE CASCADE,
                CONSTRAINT fk_deck FOREIGN KEY ("deckId") REFERENCES flashcard_decks(id) ON DELETE CASCADE
            );
        `);

    console.log(
      "✅ Đã tạo bảng flashcard_study_history thành công!"
    );
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

createTable();
