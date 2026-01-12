import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  getExamResult,
  type Answer,
  type ExamPackageDetail,
  type ExamResult as ExamResultType,
  type Question,
} from "../../services/examService";
import type { User } from "../../types/api";
import {
  getUser,
  isAuthenticated,
} from "../../utils/storage";
import styles from "./ExamResult.module.css";

interface ExamResults {
  examId?: number;
  selectedAnswers: { [questionId: number]: number };
  totalQuestions: number;
  answeredQuestions: number;
  timeRemaining: number;
}

const ExamResult: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user: User | null = getUser();

  // Có thể nhận kết quả từ API hoặc từ state cũ
  const attemptId = location.state?.attemptId as
    | number
    | undefined;
  const apiResult = location.state?.result as
    | ExamResultType
    | undefined;
  const results = location.state?.results as
    | ExamResults
    | undefined;
  const exam = location.state?.exam as
    | ExamPackageDetail
    | undefined;

  const [showAnswers, setShowAnswers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] =
    useState<ExamResultType | null>(null);

  useEffect(() => {
    console.log(
      "[ExamResult] location.state:",
      location.state
    );
    console.log("[ExamResult] apiResult:", apiResult);
    console.log("[ExamResult] attemptId:", attemptId);

    if (!isAuthenticated()) {
      navigate("/login", { replace: true });
      return;
    }

    // Nếu có apiResult từ navigate state, sử dụng nó
    if (apiResult) {
      console.log(
        "[ExamResult] Using apiResult from navigation state"
      );
      setResultData(apiResult);
      return;
    }

    // Nếu có attemptId, fetch từ API
    if (attemptId) {
      console.log(
        "[ExamResult] Fetching result for attemptId:",
        attemptId
      );
      fetchResult(attemptId);
      return;
    }

    // Không có gì, redirect về exams
    if (!results) {
      navigate("/exams", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchResult = async (id: number) => {
    try {
      setLoading(true);
      const response = await getExamResult(id);
      if (response.success && response.data) {
        setResultData(response.data);
      }
    } catch (error) {
      console.error("Error fetching result:", error);
    } finally {
      setLoading(false);
    }
  };

  // Hiển thị loading
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          Đang tải kết quả...
        </div>
      </div>
    );
  }

  // Sử dụng kết quả từ API nếu có
  if (resultData) {
    const timeTaken = resultData.timeTaken || 0;
    const timeMinutes = isNaN(timeTaken)
      ? 0
      : Math.floor(timeTaken / 60);
    const timeSeconds = isNaN(timeTaken)
      ? 0
      : timeTaken % 60;
    const displayScore = resultData.score || 0;
    const displayTotalMarks = resultData.totalMarks || 100;
    const displayPercentage = resultData.percentage || 0;
    const displayCorrect = resultData.correctAnswers || 0;
    const displayTotal = resultData.totalQuestions || 0;
    const displayIncorrect =
      resultData.incorrectAnswers || 0;
    const displayUnanswered =
      resultData.unansweredQuestions || 0;

    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Kết quả bài thi</h1>
          <h2 className={styles.examTitle}>
            {resultData.examTitle}
          </h2>

          <div className={styles.scoreSection}>
            <div className={styles.scoreCircle}>
              <div className={styles.scoreValue}>
                {displayScore}/{displayTotalMarks}
              </div>
              <div className={styles.scoreLabel}>
                Điểm ({displayPercentage}%)
              </div>
            </div>
            <div className={styles.scoreDetails}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  Số câu đúng:
                </span>
                <span className={styles.detailValue}>
                  {displayCorrect}/{displayTotal}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  Số câu sai:
                </span>
                <span className={styles.detailValue}>
                  {displayIncorrect}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  Chưa trả lời:
                </span>
                <span className={styles.detailValue}>
                  {displayUnanswered}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  Thời gian làm bài:
                </span>
                <span className={styles.detailValue}>
                  {timeMinutes} phút {timeSeconds} giây
                </span>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              className={styles.viewAnswersButton}
              onClick={() => setShowAnswers(!showAnswers)}
            >
              {showAnswers ? "Ẩn đáp án" : "Xem đáp án"}
            </button>
            <Link to="/exams" className={styles.backButton}>
              Quay lại danh sách
            </Link>
            <Link
              to={`/exams/${resultData.examId}`}
              className={styles.retryButton}
            >
              Làm lại
            </Link>
          </div>

          {showAnswers && resultData.answers && (
            <div className={styles.answersSection}>
              <h3 className={styles.answersTitle}>
                Chi tiết đáp án
              </h3>
              <div className={styles.questionsList}>
                {resultData.answers.map((answer, index) => (
                  <div
                    key={answer.questionId}
                    className={`${styles.questionItem} ${answer.isCorrect ? styles.correct : styles.incorrect}`}
                  >
                    <div className={styles.questionHeader}>
                      <span
                        className={styles.questionNumber}
                      >
                        Câu {index + 1}:
                      </span>
                      <span
                        className={styles.questionStatus}
                      >
                        {answer.selectedAnswerId
                          ? answer.isCorrect
                            ? "✓ Đúng"
                            : "✗ Sai"
                          : "⚠ Chưa trả lời"}
                      </span>
                    </div>
                    <p className={styles.questionText}>
                      {answer.questionText}
                    </p>

                    {/* Hiển thị tất cả các đáp án */}
                    {answer.allAnswers &&
                      answer.allAnswers.length > 0 && (
                        <div className={styles.answersList}>
                          {answer.allAnswers.map((opt) => {
                            const isSelected =
                              opt.id ===
                              answer.selectedAnswerId;
                            const isCorrectAnswer =
                              opt.isCorrect;

                            return (
                              <div
                                key={opt.id}
                                className={`${styles.answerItem} ${
                                  isSelected
                                    ? styles.selected
                                    : ""
                                } ${isCorrectAnswer ? styles.correctAnswer : ""}`}
                              >
                                <span
                                  className={
                                    styles.answerOption
                                  }
                                >
                                  {opt.option}.
                                </span>
                                <span
                                  className={
                                    styles.answerText
                                  }
                                >
                                  {opt.answerText}
                                </span>
                                {isCorrectAnswer && (
                                  <span
                                    className={
                                      styles.correctBadge
                                    }
                                  >
                                    ✓ Đáp án đúng
                                  </span>
                                )}
                                {isSelected &&
                                  !isCorrectAnswer && (
                                    <span
                                      className={
                                        styles.wrongBadge
                                      }
                                    >
                                      ✗ Bạn chọn
                                    </span>
                                  )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                    {answer.explanation && (
                      <p className={styles.explanation}>
                        <strong>Giải thích:</strong>{" "}
                        {answer.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fallback: Sử dụng kết quả tính toán local (code cũ)
  if (!results || !exam) {
    return null;
  }

  // Tính điểm số
  let correctAnswers = 0;
  exam.questions.forEach((question: Question) => {
    const selectedAnswerId =
      results.selectedAnswers[question.id];
    if (selectedAnswerId) {
      const selectedAnswer = question.answers.find(
        (a: Answer) => a.id === selectedAnswerId
      );
      if (selectedAnswer?.isCorrect) {
        correctAnswers++;
      }
    }
  });

  const score = Math.round(
    (correctAnswers / exam.totalQuestions) * 100
  );
  const timeSpent =
    exam.duration * 60 - results.timeRemaining;
  const minutesSpent = Math.floor(timeSpent / 60);
  const secondsSpent = timeSpent % 60;

  const getSelectedAnswer = (question: Question) => {
    const selectedAnswerId =
      results.selectedAnswers[question.id];
    return question.answers.find(
      (a: Answer) => a.id === selectedAnswerId
    );
  };

  const getCorrectAnswer = (question: Question) => {
    return question.answers.find(
      (a: Answer) => a.isCorrect
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Kết quả bài thi</h1>
        <h2 className={styles.examTitle}>{exam.title}</h2>

        <div className={styles.scoreSection}>
          <div className={styles.scoreCircle}>
            <div className={styles.scoreValue}>{score}</div>
            <div className={styles.scoreLabel}>Điểm</div>
          </div>
          <div className={styles.scoreDetails}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>
                Số câu đúng:
              </span>
              <span className={styles.detailValue}>
                {correctAnswers}/{exam.totalQuestions}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>
                Số câu sai:
              </span>
              <span className={styles.detailValue}>
                {exam.totalQuestions - correctAnswers}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>
                Thời gian làm bài:
              </span>
              <span className={styles.detailValue}>
                {minutesSpent} phút {secondsSpent} giây
              </span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.viewAnswersButton}
            onClick={() => setShowAnswers(!showAnswers)}
          >
            {showAnswers ? "Ẩn đáp án" : "Xem đáp án"}
          </button>
          <Link to="/exams" className={styles.backButton}>
            Quay lại danh sách
          </Link>
          <Link
            to={`/exams/${exam.id}`}
            className={styles.retryButton}
          >
            Làm lại
          </Link>
        </div>

        {showAnswers && (
          <div className={styles.answersSection}>
            <h3 className={styles.answersTitle}>
              Chi tiết đáp án
            </h3>
            <div className={styles.questionsList}>
              {exam.questions.map(
                (question: Question, index: number) => {
                  const selectedAnswer =
                    getSelectedAnswer(question);
                  const correctAnswer =
                    getCorrectAnswer(question);
                  const isCorrect =
                    selectedAnswer?.isCorrect || false;

                  return (
                    <div
                      key={question.id}
                      className={`${styles.questionItem} ${isCorrect ? styles.correct : styles.incorrect}`}
                    >
                      <div
                        className={styles.questionHeader}
                      >
                        <span
                          className={styles.questionNumber}
                        >
                          Câu {index + 1}:
                        </span>
                        <span
                          className={styles.questionStatus}
                        >
                          {isCorrect ? "✓ Đúng" : "✗ Sai"}
                        </span>
                      </div>
                      <p className={styles.questionText}>
                        {question.questionText}
                      </p>
                      <div className={styles.answersList}>
                        {question.answers.map(
                          (answer: Answer) => {
                            const isSelected =
                              selectedAnswer?.id ===
                              answer.id;
                            const isCorrectAnswer =
                              answer.isCorrect;

                            return (
                              <div
                                key={answer.id}
                                className={`${styles.answerItem} ${
                                  isSelected
                                    ? styles.selected
                                    : ""
                                } ${isCorrectAnswer ? styles.correctAnswer : ""}`}
                              >
                                <span
                                  className={
                                    styles.answerOption
                                  }
                                >
                                  {answer.option}.
                                </span>
                                <span
                                  className={
                                    styles.answerText
                                  }
                                >
                                  {answer.answerText}
                                </span>
                                {isCorrectAnswer && (
                                  <span
                                    className={
                                      styles.correctBadge
                                    }
                                  >
                                    Đáp án đúng
                                  </span>
                                )}
                                {isSelected &&
                                  !isCorrectAnswer && (
                                    <span
                                      className={
                                        styles.wrongBadge
                                      }
                                    >
                                      Bạn chọn
                                    </span>
                                  )}
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamResult;
