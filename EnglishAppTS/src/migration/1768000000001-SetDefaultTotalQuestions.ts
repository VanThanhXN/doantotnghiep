import { MigrationInterface, QueryRunner } from "typeorm";

export class SetDefaultTotalQuestions1768000000001 implements MigrationInterface {
  name = "SetDefaultTotalQuestions1768000000001";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Set default value for totalQuestions
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "totalQuestions" SET DEFAULT 0`
    );
    // Update existing null values to 0
    await queryRunner.query(
      `UPDATE "exams" SET "totalQuestions" = 0 WHERE "totalQuestions" IS NULL`
    );
  }

  public async down(
    queryRunner: QueryRunner
  ): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "totalQuestions" DROP DEFAULT`
    );
  }
}
