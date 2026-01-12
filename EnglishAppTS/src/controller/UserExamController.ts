import { Request, Response } from "express";
import { UserExamService } from "../service/userExamService";

const userExamService = new UserExamService();

export class UserExamController {
  // POST /api/user/exams/:examId/start
  static async startExam(
    req: Request,
    res: Response
  ): Promise<void> {
    const examId = parseInt(req.params.examId);
    console.log("1");
    const userId = req.user.id;
    console.log("2");
    const attempt = await userExamService.startExam(
      userId,
      examId
    );
    res.status(201).json({
      success: true,
      data: attempt,
      message: "Exam started successfully",
    });
  }
  // POST /api/user/attempts/:attemptId/answers
  static async submitAnswer(
    req: Request,
    res: Response
  ): Promise<void> {
    const attemptId = req.params.attemptId;
    const { questionId, answerId } = req.body;
    const userAnswer = await userExamService.submitAnswer(
      attemptId,
      questionId,
      answerId
    );
    res.json({
      success: true,
      data: userAnswer,
      message: "Answer submitted successfully",
    });
  }
  // POST /api/user/attempts/:attemptId/submit
  static async submitExam(req: Request, res: Response) {
    try {
      const attemptId = parseInt(req.params.attemptId);

      // Submit bài thi
      await userExamService.submitExam(attemptId);

      // Lấy kết quả chi tiết
      const attempt =
        await userExamService.getExamResult(attemptId);

      if (!attempt) {
        res.status(404).json({
          success: false,
          message: "Attempt not found after submit",
        });
        return;
      }

      // Format response giống getExamResult
      // Đếm tổng số câu hỏi từ exam.questions thay vì dùng totalQuestions
      const totalQuestions =
        attempt.exam?.questions?.length ||
        attempt.totalQuestions ||
        0;
      const answeredCount =
        attempt.userAnswers?.length || 0;
      const correctAnswers =
        attempt.userAnswers?.filter((ua) => ua.isCorrect)
          .length || 0;
      const incorrectAnswers =
        answeredCount - correctAnswers;
      const unansweredQuestions = Math.max(
        0,
        totalQuestions - answeredCount
      );

      // Tính điểm theo totalMarks của đề thi
      const totalMarks = attempt.exam?.totalMarks || 100;
      let score = 0;
      let percentage = 0;
      if (totalQuestions > 0) {
        percentage = Math.round(
          (correctAnswers / totalQuestions) * 100
        );
        score = Math.round(
          (correctAnswers / totalQuestions) * totalMarks
        );
      }

      const timeTaken = attempt.timeSpent || 0;

      // Format answers array
      const answers =
        attempt.userAnswers?.map((userAnswer) => {
          const correctAnswer =
            userAnswer.question?.answers?.find(
              (a: any) => a.isCorrect
            );
          const selectedAnswer =
            userAnswer.question?.answers?.find(
              (a: any) => a.id === userAnswer.answerId
            );

          return {
            questionId: userAnswer.questionId,
            questionText:
              userAnswer.question?.questionText || "",
            selectedAnswerId:
              userAnswer.answerId || undefined,
            selectedAnswerText:
              selectedAnswer?.answerText || undefined,
            correctAnswerId: correctAnswer?.id || 0,
            correctAnswerText:
              correctAnswer?.answerText || "",
            isCorrect: userAnswer.isCorrect || false,
            explanation:
              userAnswer.question?.explanation || undefined,
            allAnswers:
              userAnswer.question?.answers?.map(
                (a: any) => ({
                  id: a.id,
                  option: a.option,
                  answerText: a.answerText,
                  isCorrect: a.isCorrect,
                })
              ) || [],
          };
        }) || [];

      // Thêm các câu hỏi chưa được trả lời
      if (attempt.exam?.questions) {
        const answeredQuestionIds = new Set(
          attempt.userAnswers?.map((ua) => ua.questionId) ||
            []
        );
        attempt.exam.questions.forEach((question: any) => {
          if (!answeredQuestionIds.has(question.id)) {
            const correctAnswer = question.answers?.find(
              (a: any) => a.isCorrect
            );
            answers.push({
              questionId: question.id,
              questionText: question.questionText || "",
              selectedAnswerId: undefined,
              selectedAnswerText: undefined,
              correctAnswerId: correctAnswer?.id || 0,
              correctAnswerText:
                correctAnswer?.answerText || "",
              isCorrect: false,
              explanation:
                question.explanation || undefined,
              allAnswers:
                question.answers?.map((a: any) => ({
                  id: a.id,
                  option: a.option,
                  answerText: a.answerText,
                  isCorrect: a.isCorrect,
                })) || [],
            });
          }
        });
      }

      const formattedResult = {
        attemptId: attempt.id,
        examId: attempt.examId,
        examTitle: attempt.exam?.title || "",
        score: score,
        totalMarks: totalMarks,
        totalQuestions: totalQuestions,
        correctAnswers: correctAnswers,
        incorrectAnswers: incorrectAnswers,
        unansweredQuestions: unansweredQuestions,
        percentage: percentage,
        timeTaken: timeTaken,
        startTime: attempt.startedAt?.toISOString() || "",
        endTime: attempt.completedAt?.toISOString() || "",
        answers: answers,
      };

      console.log(
        `[submitExam] Result: score=${score}/${totalMarks}, correct=${correctAnswers}/${totalQuestions}, time=${timeTaken}s`
      );

      res.json({
        success: true,
        data: formattedResult,
        message: "Exam submitted successfully",
      });
    } catch (error: any) {
      console.error("[submitExam] Error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Error submitting exam",
      });
    }
  }
  // GET /api/user/attempts/:attemptId/result - Lấy kết quả bài thi
  static async getExamResult(req: Request, res: Response) {
    const attemptId = parseInt(req.params.attemptId);
    const attempt =
      await userExamService.getExamResult(attemptId);
    if (!attempt) {
      res.status(404).json({
        success: false,
        message: "Attempt not found",
      });
      return;
    }

    // Format response theo interface ExamResult của frontend
    // Đếm tổng số câu hỏi từ exam.questions thay vì dùng totalQuestions
    const totalQuestions =
      attempt.exam?.questions?.length ||
      attempt.totalQuestions ||
      0;
    const answeredCount = attempt.userAnswers?.length || 0;
    const correctAnswers =
      attempt.userAnswers?.filter((ua) => ua.isCorrect)
        .length || 0;
    const incorrectAnswers = answeredCount - correctAnswers;
    const unansweredQuestions = Math.max(
      0,
      totalQuestions - answeredCount
    );

    // Tính điểm theo totalMarks của đề thi
    const totalMarks = attempt.exam?.totalMarks || 100;
    let score = 0;
    let percentage = 0;
    if (totalQuestions > 0) {
      percentage = Math.round(
        (correctAnswers / totalQuestions) * 100
      );
      score = Math.round(
        (correctAnswers / totalQuestions) * totalMarks
      );
    }

    const timeTaken = attempt.timeSpent || 0;

    // Format answers array
    const answers =
      attempt.userAnswers?.map((userAnswer) => {
        // Tìm đáp án đúng từ question.answers
        const correctAnswer =
          userAnswer.question?.answers?.find(
            (a: any) => a.isCorrect
          );
        // Tìm đáp án user đã chọn
        const selectedAnswer =
          userAnswer.question?.answers?.find(
            (a: any) => a.id === userAnswer.answerId
          );

        return {
          questionId: userAnswer.questionId,
          questionText:
            userAnswer.question?.questionText || "",
          selectedAnswerId:
            userAnswer.answerId || undefined,
          selectedAnswerText:
            selectedAnswer?.answerText || undefined,
          correctAnswerId: correctAnswer?.id || 0,
          correctAnswerText:
            correctAnswer?.answerText || "",
          isCorrect: userAnswer.isCorrect || false,
          explanation:
            userAnswer.question?.explanation || undefined,
          allAnswers:
            userAnswer.question?.answers?.map((a: any) => ({
              id: a.id,
              option: a.option,
              answerText: a.answerText,
              isCorrect: a.isCorrect,
            })) || [],
        };
      }) || [];

    // Thêm các câu hỏi chưa được trả lời vào answers array
    if (attempt.exam?.questions) {
      const answeredQuestionIds = new Set(
        attempt.userAnswers?.map((ua) => ua.questionId) ||
          []
      );
      attempt.exam.questions.forEach((question: any) => {
        if (!answeredQuestionIds.has(question.id)) {
          const correctAnswer = question.answers?.find(
            (a: any) => a.isCorrect
          );
          answers.push({
            questionId: question.id,
            questionText: question.questionText || "",
            selectedAnswerId: undefined,
            selectedAnswerText: undefined,
            correctAnswerId: correctAnswer?.id || 0,
            correctAnswerText:
              correctAnswer?.answerText || "",
            isCorrect: false,
            explanation: question.explanation || undefined,
            allAnswers:
              question.answers?.map((a: any) => ({
                id: a.id,
                option: a.option,
                answerText: a.answerText,
                isCorrect: a.isCorrect,
              })) || [],
          });
        }
      });
    }

    const formattedResult = {
      attemptId: attempt.id,
      examId: attempt.examId,
      examTitle: attempt.exam?.title || "",
      score: score,
      totalMarks: totalMarks,
      totalQuestions: totalQuestions,
      correctAnswers: correctAnswers,
      incorrectAnswers: incorrectAnswers,
      unansweredQuestions: unansweredQuestions,
      percentage: percentage,
      timeTaken: timeTaken,
      startTime: attempt.startedAt?.toISOString() || "",
      endTime: attempt.completedAt?.toISOString() || "",
      answers: answers,
    };

    res.json({
      success: true,
      data: formattedResult,
    });
  }

  // GET /api/user/attempts/:attemptId/status - Kiểm tra trạng thái attempt
  static async getAttemptStatus(
    req: Request,
    res: Response
  ) {
    const attemptId = parseInt(req.params.attemptId);
    const status =
      await userExamService.getAttemptStatus(attemptId);

    if (!status) {
      res.status(404).json({
        success: false,
        message: "Attempt not found",
      });
      return;
    }

    res.json({
      success: true,
      data: status,
    });
  }
}
