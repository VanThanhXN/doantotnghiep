import { IsNotEmpty, MinLength } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Question } from "./Question";
import { UserExamAttempt } from "./UserExamAttempt";

export enum ExamType {
  READING = "reading",
  LISTENING = "listening",
  WRITING = "writing",
  SPEAKING = "speaking",
}

@Entity("exams")
export class Exam {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty({ message: "Title is required" })
  @MinLength(3, { message: "Title is too short" })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "int", default: 0 })
  totalQuestions: number;

  @Column({ type: "int", default: 60 }) // in minutes
  duration: number;

  @Column({ type: "int", default: 100 })
  totalMarks: number;

  @Column({
    type: "enum",
    enum: ExamType,
    default: ExamType.READING,
  })
  type: ExamType;

  @Column({ type: "boolean", default: true })
  isActive: boolean;

  // question : đại diện cho bản ghi Question BẤT KÌ
  // question.exam : đại diện cho exam trong bản ghi Question
  @OneToMany(() => Question, (question) => question.exam)
  questions: Question[]; // 1 bai thi gom nhieu cau hoi

  @OneToMany(
    () => UserExamAttempt,
    (attempt) => attempt.exam
  )
  attempts: UserExamAttempt[]; // 1 bai thi gom nhieu lan lam

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
