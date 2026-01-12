"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = require("./src/data-source");
async function addColumns() {
    try {
        await data_source_1.AppDataSource.initialize();
        console.log('Database connected');
        // Add totalMarks column
        await data_source_1.AppDataSource.query(`ALTER TABLE exams ADD COLUMN IF NOT EXISTS "totalMarks" integer NOT NULL DEFAULT 100`);
        console.log('✅ Added totalMarks column');
        // Create enum type if not exists
        await data_source_1.AppDataSource.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'exams_type_enum') THEN 
                    CREATE TYPE exams_type_enum AS ENUM('reading', 'listening', 'writing', 'speaking'); 
                END IF; 
            END $$
        `);
        console.log('✅ Created enum type');
        // Add type column
        await data_source_1.AppDataSource.query(`ALTER TABLE exams ADD COLUMN IF NOT EXISTS type exams_type_enum NOT NULL DEFAULT 'reading'`);
        console.log('✅ Added type column');
        console.log('🎉 Migration completed successfully!');
        process.exit(0);
    }
    catch (err) {
        console.error('❌ Migration failed:', err);
        process.exit(1);
    }
}
addColumns();
//# sourceMappingURL=add-columns.js.map