import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getExamHistory,
  type ExamHistoryItem,
} from "../../services/examService";
import { isAuthenticated } from "../../utils/storage";
import styles from "./ExamHistory.module.css";

const ExamHistory: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<ExamHistoryItem[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<
    "all" | "reading" | "listening"
  >("all");

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login", { replace: true });
      return;
    }
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getExamHistory();
      if (response.success && response.data) {
        setHistory(response.data);
      } else {
        setError(
          response.message || "Không thể tải lịch sử"
        );
      }
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter((item) => {
    if (filter === "all") return true;
    return item.examType === filter;
  });

  const getScoreClass = (score: number) => {
    if (score >= 80) return styles.scoreExcellent;
    if (score >= 60) return styles.scoreGood;
    if (score >= 40) return styles.scoreFair;
    return styles.scorePoor;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          Đang tải lịch sử...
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
            onClick={fetchHistory}
            className={styles.retryButton}
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Lịch sử làm bài</h1>
        <Link to="/exams" className={styles.backLink}>
          ← Quay lại danh sách đề thi
        </Link>
      </div>

      {/* Filter tabs */}
      <div className={styles.filterTabs}>
        <button
          className={`${styles.filterTab} ${filter === "all" ? styles.active : ""}`}
          onClick={() => setFilter("all")}
        >
          Tất cả ({history.length})
        </button>
        <button
          className={`${styles.filterTab} ${filter === "reading" ? styles.active : ""}`}
          onClick={() => setFilter("reading")}
        >
          Reading (
          {
            history.filter((h) => h.examType === "reading")
              .length
          }
          )
        </button>
        <button
          className={`${styles.filterTab} ${filter === "listening" ? styles.active : ""}`}
          onClick={() => setFilter("listening")}
        >
          Listening (
          {
            history.filter(
              (h) => h.examType === "listening"
            ).length
          }
          )
        </button>
      </div>

      {/* History list */}
      {filteredHistory.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Chưa có lịch sử làm bài nào</p>
          <Link to="/exams" className={styles.startLink}>
            Bắt đầu làm bài ngay
          </Link>
        </div>
      ) : (
        <div className={styles.historyList}>
          {filteredHistory.map((item) => (
            <div
              key={item.attemptId}
              className={styles.historyCard}
            >
              <div className={styles.cardHeader}>
                <div className={styles.examInfo}>
                  <h3 className={styles.examName}>
                    {item.examName}
                  </h3>
                  <span
                    className={`${styles.examType} ${styles[item.examType]}`}
                  >
                    {item.examType === "reading"
                      ? "📖 Reading"
                      : "🎧 Listening"}
                  </span>
                </div>
                <div
                  className={`${styles.score} ${getScoreClass(item.score)}`}
                >
                  {item.score}%
                </div>
              </div>

              <div className={styles.cardBody}>
                <div className={styles.infoRow}>
                  <span className={styles.label}>
                    📅 Ngày làm:
                  </span>
                  <span className={styles.value}>
                    {item.date}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.label}>
                    ⏱️ Thời gian:
                  </span>
                  <span className={styles.value}>
                    {item.timeSpent}
                  </span>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <Link
                  to={`/exams/history/${item.attemptId}`}
                  className={styles.viewDetailButton}
                >
                  Xem chi tiết
                </Link>
                <Link
                  to={`/exams/${item.examId}`}
                  className={styles.retakeButton}
                >
                  Làm lại
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExamHistory;
