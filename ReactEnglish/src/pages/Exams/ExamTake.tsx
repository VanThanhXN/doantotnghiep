import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorModal from "../../components/common/ErrorModal/ErrorModal";
import {
  startExam,
  submitAnswer as submitAnswerApi,
  submitExam as submitExamApi,
  type Answer,
  type ExamAttempt,
  type ExamPackageDetail,
  type Question,
} from "../../services/examService";
import styles from "./ExamTake.module.css";

const ExamTake: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exam, setExam] =
    useState<ExamPackageDetail | null>(null);
  const [attempt, setAttempt] =
    useState<ExamAttempt | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] =
    useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [questionId: number]: number;
  }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<
    Set<number>
  >(new Set());
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] =
    useState(false);
  const [error, setError] = useState("");
  const [showErrorModal, setShowErrorModal] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [timerStarted, setTimerStarted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const selectedAnswersRef = useRef<{
    [questionId: number]: number;
  }>({});
  const examRef = useRef<ExamPackageDetail | null>(null);
  const attemptRef = useRef<ExamAttempt | null>(null);

  useEffect(() => {
    if (id) {
      fetchExamAndStart(parseInt(id));
    }

    // Cleanup khi unmount
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Timer effect - chỉ chạy MỘT LẦN khi timerStarted = true
  useEffect(() => {
    if (timerStarted && exam && attempt) {
      // Clear interval cũ nếu có
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Tự động nộp bài khi hết thời gian
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerStarted, exam, attempt]);

  const fetchExamAndStart = async (examId: number) => {
    try {
      setLoading(true);
      setError("");
      setTimerStarted(false);

      // Gọi startExam - server sẽ trả về attempt cũ nếu đang làm dở, hoặc tạo mới
      setStarting(true);
      const attemptResponse = await startExam(examId);

      if (
        !attemptResponse.success ||
        !attemptResponse.data
      ) {
        setError("Không thể bắt đầu bài thi");
        return;
      }

      const attemptData = attemptResponse.data;

      // Set exam từ response
      if (attemptData.exam) {
        const questionsArray =
          attemptData.exam.questions || [];
        const examData: ExamPackageDetail = {
          id: examId,
          title: attemptData.exam.title,
          description: "",
          duration: attemptData.exam.duration || 30,
          totalQuestions: questionsArray.length, // Đếm từ questions array
          type: attemptData.exam.type || "reading",
          questions: questionsArray,
        };
        setExam(examData);
        examRef.current = examData;
      }

      setAttempt(attemptData);
      attemptRef.current = attemptData;

      // Set thời gian còn lại từ server
      const remainingSeconds =
        attemptData.remainingSeconds ||
        (attemptData.exam?.duration || 30) * 60;
      setTimeRemaining(remainingSeconds);

      // Khôi phục câu trả lời đã chọn (nếu tiếp tục làm bài)
      if (
        attemptData.savedAnswers &&
        Object.keys(attemptData.savedAnswers).length > 0
      ) {
        setSelectedAnswers(attemptData.savedAnswers);
        selectedAnswersRef.current =
          attemptData.savedAnswers;
      }

      // Bắt đầu timer
      setTimerStarted(true);
    } catch (error: any) {
      console.error("Error starting exam:", error);
      setError(
        error.message || "Có lỗi xảy ra khi bắt đầu bài thi"
      );
    } finally {
      setLoading(false);
      setStarting(false);
    }
  };

  const handleAnswerSelect = async (
    questionId: number,
    answerId: number
  ) => {
    // Cập nhật state local ngay lập tức
    setSelectedAnswers((prev) => {
      const newAnswers = {
        ...prev,
        [questionId]: answerId,
      };
      selectedAnswersRef.current = newAnswers;
      return newAnswers;
    });

    // Gửi answer lên server (không chờ response)
    if (attempt) {
      try {
        await submitAnswerApi(
          attempt.id,
          questionId,
          answerId
        );
      } catch (error) {
        console.error("Error submitting answer:", error);
        // Không hiển thị lỗi để không làm gián đoạn người dùng
      }
    }
  };

  const handleFlagQuestion = (questionId: number) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleQuestionClick = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleClearSelection = () => {
    setSelectedAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[currentQuestion.id];
      return newAnswers;
    });
  };

  const handleSubmitExam = () => {
    // Kiểm tra xem đã trả lời hết tất cả câu hỏi chưa
    if (!exam) return;

    const answeredCount =
      Object.keys(selectedAnswers).length;
    const totalQuestions = exam.questions.length;

    if (answeredCount < totalQuestions) {
      const unansweredCount =
        totalQuestions - answeredCount;
      setErrorMessage(
        `Bạn chưa hoàn thành tất cả câu hỏi!\n\n` +
          `Đã làm: ${answeredCount}/${totalQuestions} câu\n` +
          `Còn lại: ${unansweredCount} câu chưa trả lời\n\n` +
          `Vui lòng trả lời hết tất cả câu hỏi trước khi nộp bài.`
      );
      setShowErrorModal(true);
      return;
    }

    // Nếu đã làm hết, hiển thị dialog xác nhận
    setShowSubmitDialog(true);
  };

  const handleAutoSubmit = async () => {
    // Tự động nộp bài khi hết thời gian
    if (!attempt) return;

    // Dừng timer hoàn toàn
    setTimerStarted(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      const response = await submitExamApi(attempt.id);
      if (response.success && response.data) {
        navigate(`/exams/${id}/result`, {
          state: {
            attemptId: attempt.id,
            result: response.data,
            exam,
          },
          replace: true, // Replace để không quay lại được
        });
      }
    } catch (error) {
      console.error("Error auto-submitting exam:", error);
      // Fallback: navigate với thông tin local
      navigate(`/exams/${id}/result`, {
        state: {
          attemptId: attempt.id,
          exam,
          selectedAnswers: selectedAnswersRef.current,
        },
        replace: true,
      });
    }
  };

  const confirmSubmitExam = async () => {
    // Dừng timer hoàn toàn
    setTimerStarted(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!attempt) {
      setError("Không tìm thấy phiên làm bài");
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitExamApi(attempt.id);

      setShowSubmitDialog(false);

      if (response.success && response.data) {
        navigate(`/exams/${id}/result`, {
          state: {
            attemptId: attempt.id,
            result: response.data,
            exam,
          },
          replace: true, // Replace để không quay lại được
        });
      } else {
        // Fallback nếu không có data từ server
        navigate(`/exams/${id}/result`, {
          state: {
            attemptId: attempt.id,
            exam,
            selectedAnswers,
          },
          replace: true,
        });
      }
    } catch (error: any) {
      console.error("Error submitting exam:", error);
      setError(
        error.message || "Có lỗi xảy ra khi nộp bài"
      );
      setSubmitting(false);
    }
  };

  const cancelSubmitExam = () => {
    setShowSubmitDialog(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading || starting) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          {starting
            ? "Đang bắt đầu bài thi..."
            : "Đang tải đề thi..."}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{error}</p>
          <button
            onClick={() => navigate("/exams")}
            className={styles.backButton}
          >
            Quay lại danh sách đề thi
          </button>
        </div>
      </div>
    );
  }

  if (!exam || !attempt) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>
            Không thể tải đề thi hoặc bắt đầu phiên làm bài
          </p>
          <button
            onClick={() => navigate("/exams")}
            className={styles.backButton}
          >
            Quay lại danh sách đề thi
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion =
    exam.questions[currentQuestionIndex];
  const totalQuestions = exam.questions.length;
  const isListening = exam.type === "listening";

  return (
    <div className={styles.container}>
      <div className={styles.examSection}>
        <div className={styles.questionContent}>
          <p className={styles.questionText}>
            <span className={styles.questionLabel}>
              Câu {currentQuestionIndex + 1}:
            </span>{" "}
            {currentQuestion.questionText}
          </p>

          {/* Audio Player cho Listening */}
          {isListening && currentQuestion.audioUrl && (
            <div className={styles.audioSection}>
              <audio
                controls
                src={`${import.meta.env.VITE_API_URL?.replace("/api/v1", "") || "http://localhost:3000"}${currentQuestion.audioUrl}`}
                className={styles.audioPlayer}
              >
                Trình duyệt của bạn không hỗ trợ audio.
              </audio>
              {currentQuestion.showTranscript &&
                currentQuestion.transcript && (
                  <details
                    className={styles.transcriptDetails}
                  >
                    <summary
                      className={styles.transcriptSummary}
                    >
                      📝 Xem transcript
                    </summary>
                    <p className={styles.transcriptText}>
                      {currentQuestion.transcript}
                    </p>
                  </details>
                )}
            </div>
          )}
        </div>

        <div className={styles.answersSection}>
          {currentQuestion.answers.map((answer: Answer) => (
            <label
              key={answer.id}
              className={`${styles.answerOption} ${
                selectedAnswers[currentQuestion.id] ===
                answer.id
                  ? styles.selected
                  : ""
              }`}
            >
              <input
                type="radio"
                name={`question-${currentQuestion.id}`}
                value={answer.id}
                checked={
                  selectedAnswers[currentQuestion.id] ===
                  answer.id
                }
                onChange={() =>
                  handleAnswerSelect(
                    currentQuestion.id,
                    answer.id
                  )
                }
              />
              <span className={styles.optionLabel}>
                {answer.option}.
              </span>
              <span className={styles.answerText}>
                {answer.answerText}
              </span>
            </label>
          ))}
        </div>

        <div className={styles.navigation}>
          <button
            className={styles.navButton}
            onClick={() =>
              setCurrentQuestionIndex((prev) =>
                Math.max(0, prev - 1)
              )
            }
            disabled={currentQuestionIndex === 0}
          >
            Câu trước
          </button>
          <button
            className={styles.clearButton}
            onClick={handleClearSelection}
            disabled={!selectedAnswers[currentQuestion.id]}
          >
            Xóa lựa chọn
          </button>
          <button
            className={styles.navButton}
            onClick={() =>
              setCurrentQuestionIndex((prev) =>
                Math.min(totalQuestions - 1, prev + 1)
              )
            }
            disabled={
              currentQuestionIndex === totalQuestions - 1
            }
          >
            Câu sau
          </button>
        </div>
      </div>

      <div className={styles.sidebar}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h2 className={styles.examTitle}>
              {exam.title}
            </h2>
            <button
              className={`${styles.flagButton} ${flaggedQuestions.has(currentQuestion.id) ? styles.flagged : ""}`}
              onClick={() =>
                handleFlagQuestion(currentQuestion.id)
              }
              title="Đánh dấu câu hỏi"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" y1="22" x2="4" y2="15" />
              </svg>
            </button>
          </div>
          <div className={styles.timer}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span className={styles.timeText}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          <button
            onClick={handleSubmitExam}
            className={styles.submitButton}
            disabled={submitting}
          >
            Nộp bài
          </button>
          {exam &&
            Object.keys(selectedAnswers).length <
              exam.questions.length && (
              <div className={styles.warningText}>
                Còn{" "}
                {exam.questions.length -
                  Object.keys(selectedAnswers).length}{" "}
                câu chưa trả lời
              </div>
            )}
        </div>

        <div className={styles.questionList}>
          <h3 className={styles.listTitle}>
            Danh sách câu hỏi
          </h3>
          <div className={styles.questionsGrid}>
            {exam.questions.map(
              (question: Question, index: number) => (
                <button
                  key={question.id}
                  className={`${styles.questionItem} ${
                    currentQuestionIndex === index
                      ? styles.active
                      : ""
                  } ${selectedAnswers[question.id] ? styles.answered : ""} ${
                    flaggedQuestions.has(question.id)
                      ? styles.flagged
                      : ""
                  }`}
                  onClick={() => handleQuestionClick(index)}
                >
                  {index + 1}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      {showSubmitDialog && (
        <div
          className={styles.dialogOverlay}
          onClick={
            submitting ? undefined : cancelSubmitExam
          }
        >
          <div
            className={styles.dialog}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.dialogTitle}>
              Xác nhận nộp bài
            </h3>
            <p className={styles.dialogMessage}>
              Bạn có chắc chắn muốn nộp bài thi này không?
              Sau khi nộp bài, bạn sẽ không thể thay đổi đáp
              án nữa.
            </p>
            <div className={styles.dialogInfo}>
              <div className={styles.dialogInfoItem}>
                <span className={styles.dialogInfoLabel}>
                  Đã làm:
                </span>
                <span className={styles.dialogInfoValue}>
                  {Object.keys(selectedAnswers).length}/
                  {exam.questions?.length || 0} câu
                </span>
              </div>
              <div className={styles.dialogInfoItem}>
                <span className={styles.dialogInfoLabel}>
                  Thời gian còn lại:
                </span>
                <span className={styles.dialogInfoValue}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
            <div className={styles.dialogActions}>
              <button
                className={styles.dialogCancel}
                onClick={cancelSubmitExam}
                disabled={submitting}
              >
                Hủy
              </button>
              <button
                className={styles.dialogConfirm}
                onClick={confirmSubmitExam}
                disabled={submitting}
              >
                {submitting ? "Đang nộp bài..." : "Nộp bài"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Modal */}
      <ErrorModal
        isOpen={showErrorModal}
        message={errorMessage}
        onClose={() => setShowErrorModal(false)}
        autoClose={false}
        title="Chưa hoàn thành bài thi"
      />
    </div>
  );
};

export default ExamTake;
