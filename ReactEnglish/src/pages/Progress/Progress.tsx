import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/common/ConfirmModal/ConfirmModal";
import SuccessModal from "../../components/common/SuccessModal/SuccessModal";
import {
  deleteExamHistory,
  getExamHistory,
  type ExamHistoryItem,
} from "../../services/examService";
import {
  deleteStudyHistory,
  getStudyHistory,
  type FlashcardStudyHistoryItem,
} from "../../services/flashcardService";
import { isAuthenticated } from "../../utils/storage";
import styles from "./Progress.module.css";

type FilterType = "all" | "today" | "week" | "month";
type TabType = "exams" | "flashcards" | "courses";

const Progress: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] =
    useState<TabType>("exams");
  const [filter, setFilter] = useState<FilterType>("all");
  const [examHistory, setExamHistory] = useState<
    ExamHistoryItem[]
  >([]);
  const [flashcardHistory, setFlashcardHistory] = useState<
    FlashcardStudyHistoryItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<
    Set<number>
  >(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] =
    useState(false);
  const [showSuccessModal, setShowSuccessModal] =
    useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login", { replace: true });
      return;
    }
    fetchHistory();
  }, [navigate]);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      // Fetch exam history
      const examResponse = await getExamHistory();
      if (examResponse.success && examResponse.data) {
        setExamHistory(examResponse.data);
      }

      // Fetch flashcard history
      const flashcardResponse = await getStudyHistory();
      if (
        flashcardResponse.success &&
        flashcardResponse.data
      ) {
        setFlashcardHistory(flashcardResponse.data);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoading(false);
    }
  };

  // Lọc theo thời gian cho exam
  const filterByDate = (items: ExamHistoryItem[]) => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    // 7 ngày gần nhất (bao gồm hôm nay)
    const weekAgo = new Date(
      today.getTime() - 6 * 24 * 60 * 60 * 1000
    );

    // 30 ngày gần nhất (bao gồm hôm nay)
    const monthAgo = new Date(
      today.getTime() - 29 * 24 * 60 * 60 * 1000
    );

    return items.filter((item) => {
      if (filter === "all") return true;

      // Parse date từ format "dd/mm/yyyy, hh:mm:ss" hoặc ISO format
      let itemDate: Date;

      // Thử parse ISO format trước (2025-12-26T...)
      if (
        item.date.includes("T") ||
        item.date.includes("-")
      ) {
        itemDate = new Date(item.date);
      } else {
        // Parse format "dd/mm/yyyy, hh:mm:ss"
        const datePart = item.date.split(", ")[0];
        const parts = datePart.split("/");
        if (parts.length !== 3) return true;

        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        itemDate = new Date(year, month, day);
      }

      // Reset time về 00:00:00 để so sánh theo ngày
      itemDate = new Date(
        itemDate.getFullYear(),
        itemDate.getMonth(),
        itemDate.getDate()
      );

      switch (filter) {
        case "today":
          return itemDate.getTime() === today.getTime();
        case "week":
          return (
            itemDate.getTime() >= weekAgo.getTime() &&
            itemDate.getTime() <= today.getTime()
          );
        case "month":
          return (
            itemDate.getTime() >= monthAgo.getTime() &&
            itemDate.getTime() <= today.getTime()
          );
        default:
          return true;
      }
    });
  };

  // Lọc theo thời gian cho flashcard
  const filterFlashcardByDate = (
    items: FlashcardStudyHistoryItem[]
  ) => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    // 7 ngày gần nhất (bao gồm hôm nay)
    const weekAgo = new Date(
      today.getTime() - 6 * 24 * 60 * 60 * 1000
    );

    // 30 ngày gần nhất (bao gồm hôm nay)
    const monthAgo = new Date(
      today.getTime() - 29 * 24 * 60 * 60 * 1000
    );

    return items.filter((item) => {
      if (filter === "all") return true;

      // Parse date từ format "dd/mm/yyyy, hh:mm:ss" hoặc ISO format
      let itemDate: Date;

      // Thử parse ISO format trước (2025-12-26T...)
      if (
        item.date.includes("T") ||
        item.date.includes("-")
      ) {
        itemDate = new Date(item.date);
      } else {
        // Parse format "dd/mm/yyyy, hh:mm:ss"
        const datePart = item.date.split(", ")[0];
        const parts = datePart.split("/");
        if (parts.length !== 3) return true;

        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        itemDate = new Date(year, month, day);
      }

      // Reset time về 00:00:00 để so sánh theo ngày
      itemDate = new Date(
        itemDate.getFullYear(),
        itemDate.getMonth(),
        itemDate.getDate()
      );

      switch (filter) {
        case "today":
          return itemDate.getTime() === today.getTime();
        case "week":
          return (
            itemDate.getTime() >= weekAgo.getTime() &&
            itemDate.getTime() <= today.getTime()
          );
        case "month":
          return (
            itemDate.getTime() >= monthAgo.getTime() &&
            itemDate.getTime() <= today.getTime()
          );
        default:
          return true;
      }
    });
  };

  const filteredExamHistory = filterByDate(examHistory);
  const filteredFlashcardHistory = filterFlashcardByDate(
    flashcardHistory
  );

  // Get current list based on active tab
  const getCurrentList = () => {
    if (activeTab === "exams") return filteredExamHistory;
    if (activeTab === "flashcards")
      return filteredFlashcardHistory;
    return [];
  };

  // Toggle select item
  const toggleSelectItem = (id: number) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
  };

  // Select all
  const selectAll = () => {
    const currentList = getCurrentList();
    if (selectedItems.size === currentList.length) {
      setSelectedItems(new Set());
    } else {
      if (activeTab === "exams") {
        setSelectedItems(
          new Set(
            filteredExamHistory.map(
              (item) => item.attemptId
            )
          )
        );
      } else if (activeTab === "flashcards") {
        setSelectedItems(
          new Set(
            filteredFlashcardHistory.map((item) => item.id)
          )
        );
      }
    }
  };

  // Mở modal xác nhận xóa
  const handleDeleteClick = () => {
    if (selectedItems.size === 0) return;
    setShowConfirmModal(true);
  };

  // Delete selected
  const deleteSelected = async () => {
    setShowConfirmModal(false);

    try {
      setDeleting(true);
      const count = selectedItems.size;

      if (activeTab === "exams") {
        const deletePromises = Array.from(
          selectedItems
        ).map((id) => deleteExamHistory(id));
        await Promise.all(deletePromises);
        setExamHistory((prev) =>
          prev.filter(
            (item) => !selectedItems.has(item.attemptId)
          )
        );
      } else if (activeTab === "flashcards") {
        const deletePromises = Array.from(
          selectedItems
        ).map((id) => deleteStudyHistory(id));
        await Promise.all(deletePromises);
        setFlashcardHistory((prev) =>
          prev.filter((item) => !selectedItems.has(item.id))
        );
      }

      setSelectedItems(new Set());
      setIsSelectMode(false);
      setSuccessMessage(
        `Đã xóa thành công ${count} lịch sử!`
      );
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Error deleting history:", err);
      setSuccessMessage(
        "Có lỗi khi xóa lịch sử. Vui lòng thử lại."
      );
      setShowSuccessModal(true);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>Đang tải...</div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <div className={styles.heroGradient}></div>
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&h=1080&fit=crop&q=80"
            alt="Progress"
            className={styles.heroImage}
          />
        </div>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Lịch Sử Học Tập
          </h1>
          <p className={styles.heroSubtitle}>
            Theo dõi quá trình học tập của bạn
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className={styles.main}>
        {/* Tab Navigation */}
        <div className={styles.tabNav}>
          <button
            className={`${styles.tabButton} ${activeTab === "exams" ? styles.active : ""}`}
            onClick={() => {
              setActiveTab("exams");
              setSelectedItems(new Set());
              setIsSelectMode(false);
            }}
          >
            📝 Bài thi ({examHistory.length})
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === "flashcards" ? styles.active : ""}`}
            onClick={() => {
              setActiveTab("flashcards");
              setSelectedItems(new Set());
              setIsSelectMode(false);
            }}
          >
            🎴 Flashcard ({flashcardHistory.length})
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === "courses" ? styles.active : ""}`}
            onClick={() => {
              setActiveTab("courses");
              setSelectedItems(new Set());
              setIsSelectMode(false);
            }}
          >
            📚 Khóa học
          </button>
        </div>

        {/* Filter Bar */}
        <div className={styles.filterBar}>
          <div className={styles.filterButtons}>
            <button
              className={`${styles.filterBtn} ${filter === "all" ? styles.active : ""}`}
              onClick={() => setFilter("all")}
            >
              Tất cả
            </button>
            <button
              className={`${styles.filterBtn} ${filter === "week" ? styles.active : ""}`}
              onClick={() => setFilter("week")}
            >
              Tuần
            </button>
            <button
              className={`${styles.filterBtn} ${filter === "month" ? styles.active : ""}`}
              onClick={() => setFilter("month")}
            >
              Tháng
            </button>
          </div>

          <div className={styles.actionButtons}>
            {isSelectMode ? (
              <>
                <button
                  className={styles.selectAllBtn}
                  onClick={selectAll}
                >
                  {selectedItems.size ===
                  getCurrentList().length
                    ? "Bỏ chọn"
                    : "Chọn tất cả"}
                </button>
                <button
                  className={styles.deleteBtn}
                  onClick={handleDeleteClick}
                  disabled={
                    selectedItems.size === 0 || deleting
                  }
                >
                  {deleting
                    ? "Đang xóa..."
                    : `🗑️ Xóa (${selectedItems.size})`}
                </button>
                <button
                  className={styles.cancelBtn}
                  onClick={() => {
                    setIsSelectMode(false);
                    setSelectedItems(new Set());
                  }}
                >
                  Hủy
                </button>
              </>
            ) : (
              <button
                className={styles.selectModeBtn}
                onClick={() => setIsSelectMode(true)}
              >
                Chọn để xóa
              </button>
            )}
          </div>
        </div>

        {/* Exam History Tab */}
        {activeTab === "exams" && (
          <div className={styles.historySection}>
            {filteredExamHistory.length === 0 ? (
              <div className={styles.emptyState}>
                <p>Không có lịch sử làm bài nào</p>
                <Link
                  to="/exams"
                  className={styles.startLink}
                >
                  Bắt đầu làm bài ngay
                </Link>
              </div>
            ) : (
              <div className={styles.historyList}>
                {filteredExamHistory.map((item) => (
                  <div
                    key={item.attemptId}
                    className={`${styles.historyItem} ${selectedItems.has(item.attemptId) ? styles.selected : ""}`}
                    onClick={() => {
                      if (isSelectMode) {
                        toggleSelectItem(item.attemptId);
                      } else {
                        navigate(
                          `/exams/history/${item.attemptId}`
                        );
                      }
                    }}
                  >
                    {isSelectMode && (
                      <div className={styles.checkbox}>
                        <input
                          type="checkbox"
                          checked={selectedItems.has(
                            item.attemptId
                          )}
                          onChange={() =>
                            toggleSelectItem(item.attemptId)
                          }
                          onClick={(e) =>
                            e.stopPropagation()
                          }
                        />
                      </div>
                    )}
                    <div className={styles.historyInfo}>
                      <h3 className={styles.historyName}>
                        {item.examName}
                      </h3>
                      <div className={styles.historyMeta}>
                        <span
                          className={`${styles.historyType} ${styles[item.examType]}`}
                        >
                          {item.examType === "reading"
                            ? "📖 Reading"
                            : "🎧 Listening"}
                        </span>
                        <span
                          className={styles.historyDate}
                        >
                          📅 {item.date}
                        </span>
                        <span
                          className={styles.historyTime}
                        >
                          ⏱️ {item.timeSpent}
                        </span>
                      </div>
                    </div>
                    <div className={styles.historyScore}>
                      <span
                        className={`${styles.scoreValue} ${
                          item.score >= 80
                            ? styles.excellent
                            : item.score >= 60
                              ? styles.good
                              : item.score >= 40
                                ? styles.fair
                                : styles.poor
                        }`}
                      >
                        {item.score} điểm
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Flashcard History Tab */}
        {activeTab === "flashcards" && (
          <div className={styles.historySection}>
            {filteredFlashcardHistory.length === 0 ? (
              <div className={styles.emptyState}>
                <p>Không có lịch sử học Flashcard nào</p>
                <Link
                  to="/flashcards"
                  className={styles.startLink}
                >
                  Học Flashcard ngay
                </Link>
              </div>
            ) : (
              <div className={styles.historyList}>
                {filteredFlashcardHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`${styles.historyItem} ${selectedItems.has(item.id) ? styles.selected : ""}`}
                    onClick={() => {
                      if (isSelectMode) {
                        toggleSelectItem(item.id);
                      } else {
                        navigate(
                          `/flashcards/${item.deckId}`
                        );
                      }
                    }}
                  >
                    {isSelectMode && (
                      <div className={styles.checkbox}>
                        <input
                          type="checkbox"
                          checked={selectedItems.has(
                            item.id
                          )}
                          onChange={() =>
                            toggleSelectItem(item.id)
                          }
                          onClick={(e) =>
                            e.stopPropagation()
                          }
                        />
                      </div>
                    )}
                    <div className={styles.historyInfo}>
                      <h3 className={styles.historyName}>
                        {item.deckName}
                      </h3>
                      <div className={styles.historyMeta}>
                        <span
                          className={styles.historyType}
                        >
                          🎴 Flashcard
                        </span>
                        <span
                          className={styles.historyDate}
                        >
                          📅 {item.date}
                        </span>
                        <span
                          className={styles.historyTime}
                        >
                          ⏱️ {item.timeSpent}
                        </span>
                      </div>
                    </div>
                    <div className={styles.historyScore}>
                      <span
                        className={`${styles.scoreValue} ${styles.good}`}
                      >
                        {item.cardsStudied} thẻ
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Courses History Tab */}
        {activeTab === "courses" && (
          <div className={styles.historySection}>
            <div className={styles.emptyState}>
              <p>📚 Lịch sử xem khóa học</p>
              <p className={styles.comingSoon}>
                Tính năng đang được phát triển
              </p>
              <Link
                to="/courses"
                className={styles.startLink}
              >
                Xem khóa học ngay
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        title="Xác nhận xóa"
        message={`Bạn có chắc muốn xóa ${selectedItems.size} lịch sử đã chọn? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={deleteSelected}
        onCancel={() => setShowConfirmModal(false)}
        variant="danger"
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        title="Thành công!"
        message={successMessage}
        onClose={() => setShowSuccessModal(false)}
        autoClose={true}
        autoCloseDelay={2000}
      />
    </div>
  );
};

export default Progress;
