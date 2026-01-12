import React, { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  getHistoryById,
  type ExamHistoryDetail,
} from "../../services/examService";
import { isAuthenticated } from "../../utils/storage";
import styles from "./ExamHistoryDetail.module.css";

const ExamHistoryDetail: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [detail, setDetail] =
    useState<ExamHistoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login", { replace: true });
      return;
    }
    if (attemptId) {
      fetchDetail(parseInt(attemptId));
    }
  }, [attemptId]);

  const fetchDetail = async (id: number) => {
    try {
      setLoading(true);
      setError("");
      const response = await getHistoryById(id);
      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setError(
          response.message || "Không thể tải chi tiết"
        );
      }
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const getScoreClass = (score: number) => {
    if (score >= 80) return styles.excellent;
    if (score >= 60) return styles.good;
    if (score >= 40) return styles.fair;
    return styles.poor;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          Đang tải chi tiết...
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{error || "Không tìm thấy lịch sử"}</p>
          <Link
            to="/exams/history"
            className={styles.backButton}
          >
            Quay lại lịch sử
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <Link
          to="/exams/history"
          className={styles.backLink}
        >
          ← Quay lại lịch sử
        </Link>
      </div>

      {/* Result Summary */}
      <div className={styles.resultCard}>
        <div className={styles.examHeader}>
          <h1 className={styles.examTitle}>
            {detail.examName}
          </h1>
          <span
            className={`${styles.examType} ${styles[detail.examType]}`}
          >
            {detail.examType === "reading"
              ? "📖 Reading"
              : "🎧 Listening"}
          </span>
        </div>

        <div className={styles.scoreSection}>
          <div
            className={`${styles.scoreCircle} ${getScoreClass(detail.percentage)}`}
          >
            <span className={styles.scoreValue}>
              {detail.percentage}
            </span>
            <span className={styles.scoreLabel}>Điểm</span>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {detail.correctAnswers}
            </span>
            <span className={styles.statLabel}>Đúng</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {detail.incorrectAnswers}
            </span>
            <span className={styles.statLabel}>Sai</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {detail.unansweredQuestions}
            </span>
            <span className={styles.statLabel}>Bỏ qua</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {detail.totalQuestions}
            </span>
            <span className={styles.statLabel}>
              Tổng câu
            </span>
          </div>
        </div>

        <div className={styles.metaInfo}>
          <div className={styles.metaItem}>
            <span>📅 Ngày làm:</span>
            <strong>{detail.date}</strong>
          </div>
          <div className={styles.metaItem}>
            <span>⏱️ Thời gian:</span>
            <strong>{detail.timeSpent}</strong>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.showAnswersButton}
            onClick={() => setShowAnswers(!showAnswers)}
          >
            {showAnswers
              ? "Ẩn đáp án"
              : "Xem đáp án chi tiết"}
          </button>
          <Link
            to={`/exams/${detail.examId}`}
            className={styles.retakeButton}
          >
            Làm lại bài thi
          </Link>
        </div>
      </div>

      {/* Answer Review */}
      {showAnswers && detail.answers && (
        <div className={styles.answerReview}>
          <h2 className={styles.sectionTitle}>
            Chi tiết đáp án
          </h2>

          {detail.answers.map((answer, index) => (
            <div
              key={answer.questionId}
              className={`${styles.questionCard} ${answer.isCorrect ? styles.correct : styles.incorrect}`}
            >
              <div className={styles.questionHeader}>
                <span className={styles.questionNumber}>
                  Câu {index + 1}
                </span>
                <span
                  className={`${styles.resultBadge} ${answer.isCorrect ? styles.correctBadge : styles.incorrectBadge}`}
                >
                  {answer.isCorrect ? "✓ Đúng" : "✗ Sai"}
                </span>
              </div>

              <p className={styles.questionText}>
                {answer.questionText}
              </p>

              <div className={styles.answersGrid}>
                {answer.allAnswers.map((opt) => (
                  <div
                    key={opt.id}
                    className={`${styles.answerOption}
                      ${opt.id === answer.selectedAnswerId ? styles.selected : ""}
                      ${opt.isCorrect ? styles.correctAnswer : ""}`}
                  >
                    <span className={styles.optionLabel}>
                      {opt.option}
                    </span>
                    <span className={styles.optionText}>
                      {opt.answerText}
                    </span>
                    {opt.isCorrect && (
                      <span className={styles.correctMark}>
                        ✓
                      </span>
                    )}
                    {opt.id === answer.selectedAnswerId &&
                      !opt.isCorrect && (
                        <span
                          className={styles.selectedMark}
                        >
                          ✗
                        </span>
                      )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExamHistoryDetail;
