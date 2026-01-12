import { AppDataSource } from "../data-source";
import { Answer } from "../entity/Answer";
import { Exam } from "../entity/Exam";
import { UserAnswer } from "../entity/UserAnswer";
import { UserExamAttempt } from "../entity/UserExamAttempt";
// import { title } from "process";

export class UserExamService {
  private attemptRepository =
    AppDataSource.getRepository(UserExamAttempt);
  private userAnswerRepository =
    AppDataSource.getRepository(UserAnswer);
  private examRepository =
    AppDataSource.getRepository(Exam);
  private answerRepository =
    AppDataSource.getRepository(Answer);

  async startExam(userId: string, examId: number) {
    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ["questions", "questions.answers"],
    });
    if (!exam) {
      throw new Error("Exam not found");
    }

    console.log(
      `[startExam] Exam ID: ${examId}, Duration: ${exam.duration} minutes`
    );

    // Kiểm tra xem có attempt in-progress không
    const existingAttempt =
      await this.attemptRepository.findOne({
        where: {
          userId,
          examId,
          status: "in_progress",
        },
        relations: ["userAnswers"],
      });

    console.log(
      `[startExam] Existing attempt: ${existingAttempt ? `ID=${existingAttempt.id}, status=${existingAttempt.status}` : "none"}`
    );

    // Nếu có attempt đang làm dở, trả về attempt đó
    if (existingAttempt) {
      // Tính thời gian còn lại
      const elapsedSeconds = Math.floor(
        (new Date().getTime() -
          new Date(existingAttempt.startedAt).getTime()) /
          1000
      );
      const durationSeconds = exam.duration * 60;
      const remainingSeconds = Math.max(
        0,
        durationSeconds - elapsedSeconds
      );

      // Nếu hết thời gian, tự động submit
      if (remainingSeconds <= 0) {
        await this.submitExam(existingAttempt.id);
        // Tạo attempt mới
      } else {
        // Lấy lại các câu trả lời đã chọn
        const savedAnswers: {
          [questionId: number]: number;
        } = {};
        if (existingAttempt.userAnswers) {
          existingAttempt.userAnswers.forEach((ua) => {
            if (ua.answerId) {
              savedAnswers[ua.questionId] = ua.answerId;
            }
          });
        }

        return {
          ...existingAttempt,
          isResumed: true,
          remainingSeconds,
          savedAnswers,
          exam: {
            title: exam.title,
            duration: exam.duration,
            type: exam.type,
            questions: exam.questions.map((q) => ({
              id: q.id,
              questionText: q.questionText,
              audioUrl: q.audioUrl,
              transcript: q.transcript,
              showTranscript: q.showTranscript,
              answers: q.answers.map((a) => ({
                id: a.id,
                option: a.option,
                answerText: a.answerText,
              })),
            })),
          },
        };
      }
    }

    // Tạo attempt mới
    const attempt = this.attemptRepository.create({
      userId,
      examId,
      startedAt: new Date(),
      totalQuestions: exam.totalQuestions,
    });
    const savedAttempt =
      await this.attemptRepository.save(attempt);
    return {
      ...savedAttempt,
      isResumed: false,
      remainingSeconds: exam.duration * 60,
      savedAnswers: {},
      exam: {
        title: exam.title,
        duration: exam.duration,
        type: exam.type,
        questions: exam.questions.map((q) => ({
          id: q.id,
          questionText: q.questionText,
          audioUrl: q.audioUrl,
          transcript: q.transcript,
          showTranscript: q.showTranscript,
          answers: q.answers.map((a) => ({
            id: a.id,
            option: a.option,
            answerText: a.answerText,
          })),
        })),
      },
    };
  }

  async submitAnswer(
    attemptId: number,
    questionId: number,
    answerId: number
  ) {
    const attemp = await this.attemptRepository.findOne({
      where: { id: attemptId },
    });
    if (!attemp) {
      throw new Error("Exam is not in progress");
    }
    // kiểm tra xem đáp án người dùng có tồn tại khoong
    const answer = await this.answerRepository.findOne({
      where: { id: answerId },
    });
    if (!answer) {
      throw new Error("Answer not found");
    }
    // kiem tra xem da tra loi hay chua
    let userAnswer =
      await this.userAnswerRepository.findOne({
        where: { attemptId, questionId },
      });
    // neu đã trả lời rồi, cập nhật đáp án và isCorrect
    if (userAnswer) {
      userAnswer.answerId = answerId;
      // để mà biFết ng dùng làm đúng hay sai thì cần so sánh với bảng answer
      userAnswer.isCorrect = answer.isCorrect;
      // nếu chưa, vào bảng user_answer tạo data lưu thông tin
    } else {
      userAnswer = await this.userAnswerRepository.create({
        attemptId,
        questionId,
        answerId,
        isCorrect: answer.isCorrect,
      });
    }

    return await this.userAnswerRepository.save(userAnswer);
  }

  async submitExam(attemptId: number) {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId },
      relations: ["userAnswers", "exam"],
    });

    if (!attempt) {
      throw new Error("Attempt not found");
    }

    // Nếu đã completed, trả về kết quả thay vì lỗi
    if (attempt.status !== "in_progress") {
      return attempt;
    }

    // Tính điểm
    // array.filter(item => điều_kiện);
    // ở đây sẽ tạo ra mảng gồm những đáp án đúng => lấy độ dài

    const correctAnswers = attempt.userAnswers
      ? attempt.userAnswers.filter((ua) => ua.isCorrect)
          .length
      : 0;
    const totalQuestions =
      attempt.exam?.totalQuestions ||
      attempt.totalQuestions ||
      1; // Tránh chia cho 0

    // Tính điểm, đảm bảo không bị Infinity hoặc NaN
    let score = 0;
    if (totalQuestions > 0) {
      score = Math.round(
        (correctAnswers / totalQuestions) * 100
      );
    }
    // Đảm bảo score là số hợp lệ
    if (!isFinite(score) || isNaN(score)) {
      score = 0;
    }

    // Tính thời gian làm bài
    let timeSpent = 0;
    if (attempt.startedAt) {
      timeSpent = Math.floor(
        (new Date().getTime() -
          new Date(attempt.startedAt).getTime()) /
          1000
      );
    }
    // Đảm bảo timeSpent là số hợp lệ
    if (
      !isFinite(timeSpent) ||
      isNaN(timeSpent) ||
      timeSpent < 0
    ) {
      timeSpent = 0;
    }

    // Cập nhật attempt
    attempt.completedAt = new Date();
    attempt.status = "completed";
    attempt.score = score;
    attempt.correctAnswers = correctAnswers;
    attempt.timeSpent = timeSpent;

    console.log(
      `[submitExam] Saving attempt ${attempt.id} with status: ${attempt.status}, score: ${score}`
    );

    const savedAttempt =
      await this.attemptRepository.save(attempt);

    console.log(
      `[submitExam] Saved attempt ${savedAttempt.id}, status after save: ${savedAttempt.status}`
    );

    return savedAttempt;
  }

  async getExamResult(
    attemptId: number
  ): Promise<UserExamAttempt | null> {
    return await this.attemptRepository.findOne({
      where: { id: attemptId },
      relations: [
        "exam",
        "exam.questions", // Load questions để format các câu chưa trả lời
        "exam.questions.answers", // Load answers của questions
        // đáp án người dùng
        "userAnswers",
        "userAnswers.question",
        // đáp án hệ thống
        "userAnswers.question.answers",
      ],
    });
  }

  // Kiểm tra trạng thái attempt
  async getAttemptStatus(attemptId: number): Promise<{
    status: string;
    isCompleted: boolean;
  } | null> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId },
      select: ["id", "status"],
    });
    if (!attempt) return null;
    return {
      status: attempt.status,
      isCompleted: attempt.status === "completed",
    };
  }
}
