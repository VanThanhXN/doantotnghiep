import { AppDataSource } from "../data-source";
import { UserAnswer } from "../entity/UserAnswer";
import { UserExamAttempt } from "../entity/UserExamAttempt";

export class HistoryService {
  private examAttemptRepository =
    AppDataSource.getRepository(UserExamAttempt);
  private userAnswerRepository =
    AppDataSource.getRepository(UserAnswer);

  async getUserExamHistory(userId: string) {
    return await this.examAttemptRepository.find({
      where: {
        user: { id: userId },
        status: "completed", // Chỉ lấy các bài thi đã hoàn thành
      },
      relations: ["exam"],
      order: { createdAt: "DESC" },
    });
  }

  async getHistoryById(attemptId: number, userId: string) {
    return await this.examAttemptRepository.findOne({
      where: {
        id: attemptId,
        user: { id: userId },
      },
      relations: [
        "exam",
        "exam.questions",
        "exam.questions.answers",
        "userAnswers",
        "userAnswers.question",
        "userAnswers.question.answers",
        "userAnswers.selectedAnswer",
      ],
    });
  }

  async deleteHistory(
    attemptId: number,
    userId: string
  ): Promise<boolean> {
    // Tìm attempt và kiểm tra quyền sở hữu
    const attempt =
      await this.examAttemptRepository.findOne({
        where: {
          id: attemptId,
          user: { id: userId },
        },
        relations: ["userAnswers"],
      });

    if (!attempt) {
      return false;
    }

    // Xóa các user answers liên quan
    if (
      attempt.userAnswers &&
      attempt.userAnswers.length > 0
    ) {
      await this.userAnswerRepository.remove(
        attempt.userAnswers
      );
    }

    // Xóa attempt
    await this.examAttemptRepository.remove(attempt);
    return true;
  }
}
