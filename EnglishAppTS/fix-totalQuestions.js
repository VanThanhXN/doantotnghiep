const { AppDataSource } = require("./build/data-source");

async function fixTotalQuestions() {
    try {
        await AppDataSource.initialize();
        console.log('✅ Database connected');
        
        // Set default value for totalQuestions
        await AppDataSource.query(`ALTER TABLE exams ALTER COLUMN "totalQuestions" SET DEFAULT 0`);
        console.log('✅ Set default value for totalQuestions to 0');
        
        // Update existing null values to 0
        await AppDataSource.query(`UPDATE exams SET "totalQuestions" = 0 WHERE "totalQuestions" IS NULL`);
        console.log('✅ Updated null values to 0');
        
        console.log('🎉 Fix completed successfully!');
        await AppDataSource.destroy();
        process.exit(0);
    } catch (err) {
        console.error('❌ Fix failed:', err.message);
        process.exit(1);
    }
}

fixTotalQuestions();

