const { Client } = require('pg');

async function fixDatabase() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        database: 'EnglishAppTS',
        user: 'postgres',
        password: '12345678'
    });

    try {
        await client.connect();
        console.log('✅ Database connected');
        
        // Set default value
        await client.query('ALTER TABLE exams ALTER COLUMN "totalQuestions" SET DEFAULT 0');
        console.log('✅ Set default value');
        
        // Update null values
        await client.query('UPDATE exams SET "totalQuestions" = 0 WHERE "totalQuestions" IS NULL');
        console.log('✅ Updated null values');
        
        console.log('🎉 Done!');
    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await client.end();
    }
}

fixDatabase();
