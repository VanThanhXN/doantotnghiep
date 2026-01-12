import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from "typeorm";

export class CreateFlashcardStudyHistory1768500000000 implements MigrationInterface {
  name = "CreateFlashcardStudyHistory1768500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "flashcard_study_history",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "userId",
            type: "int",
          },
          {
            name: "deckId",
            type: "int",
          },
          {
            name: "cardsStudied",
            type: "int",
            default: 0,
          },
          {
            name: "timeSpent",
            type: "int",
            default: 0,
          },
          {
            name: "createdAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true
    );

    // Add foreign keys
    await queryRunner.createForeignKey(
      "flashcard_study_history",
      new TableForeignKey({
        columnNames: ["userId"],
        referencedColumnNames: ["id"],
        referencedTableName: "users",
        onDelete: "CASCADE",
      })
    );

    await queryRunner.createForeignKey(
      "flashcard_study_history",
      new TableForeignKey({
        columnNames: ["deckId"],
        referencedColumnNames: ["id"],
        referencedTableName: "flashcard_decks",
        onDelete: "CASCADE",
      })
    );
  }

  public async down(
    queryRunner: QueryRunner
  ): Promise<void> {
    const table = await queryRunner.getTable(
      "flashcard_study_history"
    );
    if (table) {
      const foreignKeys = table.foreignKeys;
      for (const fk of foreignKeys) {
        await queryRunner.dropForeignKey(
          "flashcard_study_history",
          fk
        );
      }
    }
    await queryRunner.dropTable("flashcard_study_history");
  }
}
