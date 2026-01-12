import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTotalMarksAndTypeToExam1766693534004 implements MigrationInterface {
    name = 'AddTotalMarksAndTypeToExam1766693534004'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "exams" DROP COLUMN "skillType"`);
        await queryRunner.query(`ALTER TABLE "exams" ADD "totalMarks" integer NOT NULL DEFAULT '100'`);
        await queryRunner.query(`CREATE TYPE "public"."exams_type_enum" AS ENUM('reading', 'listening', 'writing', 'speaking')`);
        await queryRunner.query(`ALTER TABLE "exams" ADD "type" "public"."exams_type_enum" NOT NULL DEFAULT 'reading'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "exams" DROP COLUMN "type"`);
        await queryRunner.query(`DROP TYPE "public"."exams_type_enum"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP COLUMN "totalMarks"`);
        await queryRunner.query(`ALTER TABLE "exams" ADD "skillType" character varying(20) DEFAULT 'reading'`);
    }

}
