import { MigrationInterface, QueryRunner } from "typeorm";

export class AddExcerptToBlog1766685355142 implements MigrationInterface {
    name = 'AddExcerptToBlog1766685355142'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "blogs" ADD "excerpt" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "blogs" DROP COLUMN "excerpt"`);
    }

}
