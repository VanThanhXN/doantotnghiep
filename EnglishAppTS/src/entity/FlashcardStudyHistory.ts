import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { FlashcardDeck } from "./FlashcardDeck";
import { User } from "./User";

@Entity("flashcard_study_history")
export class FlashcardStudyHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "uuid" })
  userId: string;

  @Column({ type: "int" })
  deckId: number;

  @Column({ type: "int", default: 0 })
  cardsStudied: number; // Số thẻ đã học

  @Column({ type: "int", default: 0 })
  timeSpent: number; // Thời gian học (giây)

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: User;

  @ManyToOne(() => FlashcardDeck, { onDelete: "CASCADE" })
  @JoinColumn({ name: "deckId" })
  deck: FlashcardDeck;

  @CreateDateColumn()
  createdAt: Date;
}
