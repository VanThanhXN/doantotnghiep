import { Request, Response } from "express";
import { HistoryService } from "../service/historyService";

const historyService = new HistoryService();

export class HistoryController {
  static formatTime(seconds: number) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return (
      `${h.toString().padStart(2, "0")}:` +
      `${m.toString().padStart(2, "0")}:` +
      `${s.toString().padStart(2, "0")}`
    );
  }

  static async getExamHistory(req: Request, res: Response) {
    try {
      const userId = req.user.id;

      const history =
        await historyService.getUserExamHistory(userId);

      const result = history.map((item) => {
        const d = new Date(item.createdAt);
        const dateStr = `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getFullYear()}, ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}:${d.getSeconds().toString().padStart(2, "0")}`;

        return {
          attemptId: item.id,
          examId: item.exam?.id,
          examName: item.exam?.title,
          examType: item.exam?.type,
          date: dateStr,
          score: item.score || 0,
          timeSpent: item.timeSpent
            ? HistoryController.formatTime(item.timeSpent)
            : "00:00:00",
          timeSpentSeconds: item.timeSpent || 0,
          status: item.status,
        };
      });

      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error("Error getting exam history:", error);
      res
        .status(500)
        .json({ success: false, message: error.message });
    }
  }

  static async getHistoryById(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const attemptId = parseInt(req.params.attemptId);

      if (isNaN(attemptId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attempt ID",
        });
      }

      const attempt = await historyService.getHistoryById(
        attemptId,
        userId
      );

      if (!attempt) {
        return res.status(404).json({
          success: false,
          message: "History not found",
        });
      }

      // Tính toán kết quả
      const totalQuestions =
        attempt.exam?.questions?.length || 0;
      let correctAnswers = 0;
      let incorrectAnswers = 0;

      const answersDetail =
        attempt.userAnswers?.map((ua) => {
          const isCorrect =
            ua.selectedAnswer?.isCorrect ||
            ua.isCorrect ||
            false;
          if (isCorrect) correctAnswers++;
          else incorrectAnswers++;

          return {
            questionId: ua.question?.id,
            questionText: ua.question?.questionText,
            selectedAnswerId:
              ua.selectedAnswer?.id || ua.answerId,
            selectedAnswerText:
              ua.selectedAnswer?.answerText,
            isCorrect,
            allAnswers:
              ua.question?.answers?.map((a) => ({
                id: a.id,
                option: a.option,
                answerText: a.answerText,
                isCorrect: a.isCorrect,
              })) || [],
          };
        }) || [];

      const unansweredQuestions =
        totalQuestions - answersDetail.length;

      const result = {
        attemptId: attempt.id,
        examId: attempt.exam?.id,
        examName: attempt.exam?.title,
        examType: attempt.exam?.type,
        date: attempt.createdAt.toLocaleString("vi-VN", {
          timeZone: "Asia/Ho_Chi_Minh",
        }),
        score: attempt.score || 0,
        percentage:
          totalQuestions > 0
            ? Math.round(
                (correctAnswers / totalQuestions) * 100
              )
            : 0,
        timeSpent: attempt.timeSpent
          ? HistoryController.formatTime(attempt.timeSpent)
          : "00:00:00",
        timeSpentSeconds: attempt.timeSpent || 0,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        unansweredQuestions,
        status: attempt.status,
        answers: answersDetail,
      };

      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error("Error getting history by id:", error);
      res
        .status(500)
        .json({ success: false, message: error.message });
    }
  }

  static async deleteHistory(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const attemptId = parseInt(req.params.attemptId);

      if (isNaN(attemptId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attempt ID",
        });
      }

      const deleted = await historyService.deleteHistory(
        attemptId,
        userId
      );

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "History not found or unauthorized",
        });
      }

      res.json({
        success: true,
        message: "History deleted successfully",
      });
    } catch (error: any) {
      console.error("Error deleting history:", error);
      res
        .status(500)
        .json({ success: false, message: error.message });
    }
  }
}
