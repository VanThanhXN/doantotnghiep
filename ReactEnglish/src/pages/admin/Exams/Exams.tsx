import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../../components/admin/Layout/Layout";
import ErrorModal from "../../../components/common/ErrorModal/ErrorModal";
import Pagination from "../../../components/common/Pagination/Pagination";
import SuccessModal from "../../../components/common/SuccessModal/SuccessModal";
import { useAsync } from "../../../hooks/useAsync";
import { useFetch } from "../../../hooks/useFetch";
import { useForm } from "../../../hooks/useForm";
import { useModals } from "../../../hooks/useModal";
import { usePagination } from "../../../hooks/usePagination";
import {
  createExam,
  deleteExam,
  getAllExams,
  updateExam,
  type CreateExamData,
  type Exam,
  type UpdateExamData,
} from "../../../services/adminService";
import styles from "./Exams.module.css";

const AdminExams: React.FC = () => {
  const navigate = useNavigate();

  // Helper function để xử lý response từ getAllExams
  const fetchExamsData = async (): Promise<Exam[]> => {
    const response = await getAllExams();

    if (
      (response.success || response.status === "success") &&
      response.data?.exams &&
      Array.isArray(response.data.exams)
    ) {
      return response.data.exams;
    } else if (
      response.data &&
      Array.isArray(response.data)
    ) {
      return response.data;
    } else if (
      response.data &&
      typeof response.data === "object" &&
      !Array.isArray(response.data)
    ) {
      if (
        response.data.exams &&
        Array.isArray(response.data.exams)
      ) {
        return response.data.exams;
      }
      throw new Error(
        response.message ||
          "Không tìm thấy danh sách đề thi trong response"
      );
    }
    throw new Error(
      response.message ||
        "Không thể lấy danh sách đề thi. Format response không đúng."
    );
  };

  // Fetch exams
  const {
    data: examsData,
    loading,
    error,
    refetch,
  } = useFetch<Exam[]>({
    fetchFn: fetchExamsData,
    enabled: true,
    debounceMs: 2000,
    onError: (err) => {
      console.error(
        "❌ Lỗi khi lấy danh sách đề thi:",
        err
      );
    },
  });

  const exams = examsData || [];

  // Modals
  const modals = useModals([
    "create",
    "edit",
    "delete",
  ] as const);
  const [editingExam, setEditingExam] =
    useState<Exam | null>(null);
  const [deletingExamId, setDeletingExamId] = useState<
    string | number | null
  >(null);

  // Loading states
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Success/Error modals
  const [showSuccessModal, setShowSuccessModal] =
    useState(false);
  const [showErrorModal, setShowErrorModal] =
    useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Pagination
  const itemsPerPage = 8;
  const pagination = usePagination({
    items: exams,
    itemsPerPage,
  });

  // Create form - simplified without complex validation
  const createForm = useForm<CreateExamData>({
    initialValues: {
      title: "",
      description: "",
      totalQuestions: 40,
      duration: 60,
      totalMarks: 40,
      type: "reading" as "reading" | "listening",
    },
  });

  // Edit form
  const editForm = useForm<UpdateExamData>({
    initialValues: {
      title: "",
      description: "",
      totalQuestions: 40,
      duration: 60,
      totalMarks: 40,
      type: "reading" as "reading" | "listening",
      isActive: true,
    },
    validation: {
      totalQuestions: [
        {
          validator: (value, formData) =>
            value === undefined ||
            (Number(value) >= 0 && Number(value) <= 100),
          message: "Số câu hỏi phải từ 0-100.",
        },
      ],
      duration: [
        {
          validator: (value, formData) =>
            value === undefined || Number(value) > 0,
          message: "Thời gian làm bài phải lớn hơn 0.",
        },
      ],
      totalMarks: [
        {
          validator: (value, formData) =>
            value === undefined || Number(value) > 0,
          message: "Tổng điểm phải lớn hơn 0.",
        },
      ],
    },
  });

  // Create exam operation
  const createExamAsync = useAsync({
    asyncFn: async (examData: CreateExamData) => {
      const response = await createExam(examData);
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(
        response.message || "Không thể tạo đề thi"
      );
    },
    onSuccess: () => {
      refetch();
      modals.create.close();
      createForm.resetForm();
    },
  });

  // Update exam operation
  const updateExamAsync = useAsync({
    asyncFn: async ({
      examId,
      examData,
    }: {
      examId: string | number;
      examData: UpdateExamData;
    }) => {
      const response = await updateExam(examId, examData);
      if (
        (response.success ||
          response.status === "success") &&
        response.data
      ) {
        return response.data;
      }
      throw new Error(
        response.message || "Không thể cập nhật đề thi"
      );
    },
    onSuccess: () => {
      setSuccessMessage("Cập nhật đề thi thành công!");
      setShowSuccessModal(true);
      refetch();
      modals.edit.close();
      setEditingExam(null);
      editForm.resetForm();
    },
    onError: (err) => {
      setErrorMessage(
        err.message || "Có lỗi xảy ra khi cập nhật đề thi"
      );
      setShowErrorModal(true);
    },
  });

  // Delete exam operation
  const deleteExamAsync = useAsync({
    asyncFn: async (examId: string | number) => {
      const response = await deleteExam(examId);
      if (
        response.success ||
        response.status === "success"
      ) {
        return response;
      }
      throw new Error(
        response.message || "Không thể xóa đề thi"
      );
    },
    onSuccess: () => {
      refetch();
      modals.delete.close();
      setDeletingExamId(null);
    },
  });

  // Handlers
  const handleCreateSubmit = async (
    e?: React.FormEvent
  ) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Simple validation - chỉ check title có giá trị
    const trimmedTitle =
      createForm.values.title?.trim() || "";
    if (!trimmedTitle || trimmedTitle.length < 3) {
      setErrorMessage("Tiêu đề phải có ít nhất 3 ký tự!");
      setShowErrorModal(true);
      return;
    }

    // Kiểm tra tiêu đề trùng lặp (case-insensitive)
    const titleExists = exams.some(
      (exam) =>
        exam.title.trim().toLowerCase() ===
        trimmedTitle.toLowerCase()
    );

    if (titleExists) {
      setErrorMessage(
        "Tiêu đề này đã tồn tại! Vui lòng chọn tiêu đề khác."
      );
      setShowErrorModal(true);
      return;
    }

    // Đảm bảo dữ liệu đúng format
    const examData: CreateExamData = {
      title: trimmedTitle,
      description:
        createForm.values.description?.trim() || "",
      totalQuestions:
        Number(createForm.values.totalQuestions) || 40,
      duration: Number(createForm.values.duration) || 60,
      totalMarks:
        Number(createForm.values.totalMarks) || 40,
      type: createForm.values.type || "reading",
    };

    console.log("📤 Đang gửi data:", examData);

    setIsCreating(true);
    try {
      const response = await createExam(examData);
      console.log("📥 Response:", response);

      if (response.success && response.data) {
        modals.create.close();
        createForm.resetForm();
        setSuccessMessage("Tạo đề thi thành công!");
        setShowSuccessModal(true);
        refetch();
      } else {
        setErrorMessage(
          response.message || "Không thể tạo đề thi"
        );
        setShowErrorModal(true);
      }
    } catch (err: any) {
      console.error("❌ Lỗi khi tạo đề thi:", err);
      setErrorMessage(
        err.message || "Có lỗi xảy ra khi tạo đề thi"
      );
      setShowErrorModal(true);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditClick = (exam: Exam) => {
    setEditingExam(exam);
    editForm.setValues({
      title: exam.title,
      description: exam.description,
      totalQuestions: exam.totalQuestions,
      duration: exam.duration,
      totalMarks: exam.totalMarks,
      type:
        exam.type === "writing" || exam.type === "speaking"
          ? "reading"
          : exam.type,
      isActive: exam.isActive !== false,
    });
    modals.edit.open();
  };

  const handleUpdateSubmit = async (
    e?: React.FormEvent
  ) => {
    e?.preventDefault();
    if (!editingExam) return;

    if (!editForm.validateForm()) {
      return;
    }

    // Kiểm tra tiêu đề trùng lặp nếu có thay đổi tiêu đề
    if (
      editForm.values.title !== undefined &&
      editForm.values.title !== editingExam.title
    ) {
      const trimmedTitle = editForm.values.title.trim();
      if (!trimmedTitle || trimmedTitle.length < 3) {
        setErrorMessage("Tiêu đề phải có ít nhất 3 ký tự!");
        setShowErrorModal(true);
        return;
      }

      // Kiểm tra tiêu đề trùng với đề thi khác (không tính chính đề thi đang sửa)
      const titleExists = exams.some(
        (exam) =>
          exam.id !== editingExam.id &&
          exam.title.trim().toLowerCase() ===
            trimmedTitle.toLowerCase()
      );

      if (titleExists) {
        setErrorMessage(
          "Tiêu đề này đã tồn tại! Vui lòng chọn tiêu đề khác."
        );
        setShowErrorModal(true);
        return;
      }
    }

    // Kiểm tra có thay đổi gì không
    const hasChanges =
      (editForm.values.title !== undefined &&
        editForm.values.title !== editingExam.title) ||
      (editForm.values.description !== undefined &&
        editForm.values.description !==
          editingExam.description) ||
      (editForm.values.duration !== undefined &&
        editForm.values.duration !==
          editingExam.duration) ||
      (editForm.values.totalMarks !== undefined &&
        editForm.values.totalMarks !==
          editingExam.totalMarks) ||
      (editForm.values.type !== undefined &&
        editForm.values.type !== editingExam.type) ||
      (editForm.values.isActive !== undefined &&
        editForm.values.isActive !==
          (editingExam.isActive !== false));

    if (!hasChanges) {
      setErrorMessage(
        "Vui lòng thay đổi ít nhất một trường để cập nhật."
      );
      setShowErrorModal(true);
      return;
    }

    setIsUpdating(true);
    try {
      const response = await updateExam(
        editingExam.id,
        editForm.values
      );
      console.log("📥 Update response:", response);

      if (
        response.success ||
        response.status === "success"
      ) {
        modals.edit.close();
        setEditingExam(null);
        editForm.resetForm();
        setSuccessMessage("Cập nhật đề thi thành công!");
        setShowSuccessModal(true);
        refetch();
      } else {
        setErrorMessage(
          response.message || "Không thể cập nhật đề thi"
        );
        setShowErrorModal(true);
      }
    } catch (err: any) {
      console.error("❌ Lỗi khi cập nhật đề thi:", err);
      setErrorMessage(
        err.message || "Có lỗi xảy ra khi cập nhật đề thi"
      );
      setShowErrorModal(true);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteClick = (examId: string | number) => {
    setDeletingExamId(examId);
    modals.delete.open();
  };

  const handleDeleteConfirm = async () => {
    if (!deletingExamId) return;

    setIsDeleting(true);
    try {
      const response = await deleteExam(deletingExamId);
      console.log("📥 Delete response:", response);

      if (
        response.success ||
        response.status === "success"
      ) {
        modals.delete.close();
        setDeletingExamId(null);
        setSuccessMessage("Xóa đề thi thành công!");
        setShowSuccessModal(true);
        refetch();
      } else {
        setErrorMessage(
          response.message || "Không thể xóa đề thi"
        );
        setShowErrorModal(true);
      }
    } catch (err: any) {
      console.error("❌ Lỗi khi xóa đề thi:", err);
      setErrorMessage(
        err.message || "Có lỗi xảy ra khi xóa đề thi"
      );
      setShowErrorModal(true);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Quản lý đề thi</h1>
          <div className={styles.headerButtons}>
            <button
              onClick={() => {
                modals.create.open();
                createForm.resetForm();
              }}
              className={styles.createButton}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Tạo đề thi mới
            </button>
            <button
              onClick={() => refetch()}
              className={styles.refreshButton}
              disabled={loading}
            >
              {loading ? "Đang tải..." : "Làm mới"}
            </button>
          </div>
        </div>

        {error && (
          <div className={styles.error}>
            {error.message}
          </div>
        )}

        {loading ? (
          <div className={styles.loading}>
            Đang tải dữ liệu...
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            {exams.length === 0 ? (
              <div className={styles.empty}>
                <p>
                  Chưa có đề thi nào. Hãy tạo đề thi mới
                  bằng nút "Tạo đề thi mới" ở trên.
                </p>
              </div>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tiêu đề</th>
                    <th>Loại</th>
                    <th>Mô tả</th>
                    <th>Thời gian (phút)</th>
                    <th>Tổng điểm</th>
                    <th>Số câu hỏi</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.paginatedItems.length ===
                  0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className={styles.empty}
                      >
                        Chưa có đề thi nào
                      </td>
                    </tr>
                  ) : (
                    pagination.paginatedItems.map(
                      (exam, index) => (
                        <tr key={exam.id}>
                          <td>
                            {pagination.startIndex +
                              index +
                              1}
                          </td>
                          <td className={styles.titleCell}>
                            {exam.title}
                          </td>
                          <td>
                            <span
                              className={`${styles.typeBadge} ${
                                exam.type === "reading"
                                  ? styles.typeReading
                                  : styles.typeListening
                              }`}
                            >
                              {exam.type === "reading"
                                ? "Reading"
                                : exam.type === "listening"
                                  ? "Listening"
                                  : "-"}
                            </span>
                          </td>
                          <td
                            className={
                              styles.descriptionCell
                            }
                          >
                            {exam.description || "-"}
                          </td>
                          <td>{exam.duration}</td>
                          <td>{exam.totalMarks}</td>
                          <td>
                            {exam.totalQuestions || 0}
                          </td>
                          <td>
                            <span
                              className={`${styles.status} ${
                                exam.isActive
                                  ? styles.statusActive
                                  : styles.statusInactive
                              }`}
                            >
                              {exam.isActive
                                ? "Hoạt động"
                                : "Không hoạt động"}
                            </span>
                          </td>
                          <td className={styles.dateCell}>
                            {exam.createdAt
                              ? new Date(
                                  exam.createdAt
                                ).toLocaleDateString(
                                  "vi-VN"
                                )
                              : "-"}
                          </td>
                          <td
                            className={styles.actionsCell}
                          >
                            <div
                              className={
                                styles.actionButtons
                              }
                            >
                              <Link
                                to={`/admin/exams/${exam.id}`}
                                className={styles.viewLink}
                              >
                                Xem
                              </Link>
                              <button
                                onClick={() =>
                                  handleEditClick(exam)
                                }
                                className={
                                  styles.editButton
                                }
                              >
                                Sửa
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteClick(exam.id)
                                }
                                className={
                                  styles.deleteButton
                                }
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {!loading && exams.length > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(page) => {
              pagination.setCurrentPage(page);
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            disabled={loading}
            showInfo={true}
            totalItems={pagination.totalItems}
            itemsPerPage={pagination.itemsPerPage}
            startIndex={pagination.startIndex}
            endIndex={pagination.endIndex}
          />
        )}

        {/* Modal tạo đề thi mới */}
        {modals.create.isOpen && (
          <div
            className={styles.modalOverlay}
            onClick={() => {
              modals.create.close();
              createForm.resetForm();
            }}
          >
            <div
              className={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2>Tạo đề thi mới</h2>
                <button
                  className={styles.modalClose}
                  onClick={() => {
                    modals.create.close();
                    createForm.resetForm();
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line
                      x1="18"
                      y1="6"
                      x2="6"
                      y2="18"
                    ></line>
                    <line
                      x1="6"
                      y1="6"
                      x2="18"
                      y2="18"
                    ></line>
                  </svg>
                </button>
              </div>

              <form
                onSubmit={handleCreateSubmit}
                className={styles.modalForm}
              >
                {/* Trường Tiêu đề - BẮT BUỘC */}
                <div className={styles.formGroup}>
                  <label htmlFor="create-title">
                    Tiêu đề *
                  </label>
                  <input
                    type="text"
                    id="create-title"
                    name="title"
                    value={createForm.values.title || ""}
                    onChange={(e) =>
                      createForm.setFieldValue(
                        "title",
                        e.target.value
                      )
                    }
                    onBlur={createForm.handleBlur("title")}
                    required
                    minLength={3}
                    placeholder="Nhập tiêu đề đề thi (ví dụ: IELTS Reading Practice Test 1)"
                    autoFocus
                  />
                  {createForm.errors.title &&
                    createForm.touched.title && (
                      <span className={styles.fieldError}>
                        {createForm.errors.title}
                      </span>
                    )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="create-description">
                    Mô tả
                  </label>
                  <textarea
                    id="create-description"
                    name="description"
                    value={createForm.values.description}
                    onChange={(e) =>
                      createForm.setFieldValue(
                        "description",
                        e.target.value
                      )
                    }
                    placeholder="Nhập mô tả đề thi"
                    rows={4}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="create-type">
                    Loại đề thi *
                  </label>
                  <select
                    id="create-type"
                    name="type"
                    value={createForm.values.type}
                    onChange={(e) =>
                      createForm.setFieldValue(
                        "type",
                        e.target.value as
                          | "reading"
                          | "listening"
                      )
                    }
                    required
                  >
                    <option value="reading">
                      Reading (Đọc hiểu)
                    </option>
                    <option value="listening">
                      Listening (Nghe hiểu)
                    </option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="create-totalQuestions">
                    Số câu hỏi *
                  </label>
                  <input
                    type="number"
                    id="create-totalQuestions"
                    name="totalQuestions"
                    value={createForm.values.totalQuestions}
                    onChange={(e) =>
                      createForm.setFieldValue(
                        "totalQuestions",
                        Number(e.target.value)
                      )
                    }
                    onBlur={createForm.handleBlur(
                      "totalQuestions"
                    )}
                    required
                    min={0}
                    max={100}
                    step={1}
                    placeholder="Số câu hỏi trong đề thi"
                  />
                  {createForm.errors.totalQuestions &&
                    createForm.touched.totalQuestions && (
                      <span className={styles.fieldError}>
                        {createForm.errors.totalQuestions}
                      </span>
                    )}
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="create-duration">
                      Thời gian (phút) *
                    </label>
                    <input
                      type="number"
                      id="create-duration"
                      name="duration"
                      value={createForm.values.duration}
                      onChange={(e) =>
                        createForm.setFieldValue(
                          "duration",
                          Number(e.target.value)
                        )
                      }
                      onBlur={createForm.handleBlur(
                        "duration"
                      )}
                      required
                      min={1}
                      max={300}
                      step={1}
                    />
                    {createForm.errors.duration &&
                      createForm.touched.duration && (
                        <span className={styles.fieldError}>
                          {createForm.errors.duration}
                        </span>
                      )}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="create-totalMarks">
                      Tổng điểm *
                    </label>
                    <input
                      type="number"
                      id="create-totalMarks"
                      name="totalMarks"
                      value={createForm.values.totalMarks}
                      onChange={(e) =>
                        createForm.setFieldValue(
                          "totalMarks",
                          Number(e.target.value)
                        )
                      }
                      onBlur={createForm.handleBlur(
                        "totalMarks"
                      )}
                      required
                      min={1}
                      max={1000}
                      step={1}
                      placeholder="Tổng điểm tối đa"
                    />
                    {createForm.errors.totalMarks &&
                      createForm.touched.totalMarks && (
                        <span className={styles.fieldError}>
                          {createForm.errors.totalMarks}
                        </span>
                      )}
                  </div>
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => {
                      modals.create.close();
                      createForm.resetForm();
                    }}
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    className={styles.submitButton}
                    disabled={isCreating}
                    onClick={handleCreateSubmit}
                  >
                    {isCreating
                      ? "Đang tạo..."
                      : "Tạo đề thi"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal sửa đề thi */}
        {modals.edit.isOpen && editingExam && (
          <div
            className={styles.modalOverlay}
            onClick={() => {
              modals.edit.close();
              setEditingExam(null);
              editForm.resetForm();
            }}
          >
            <div
              className={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2>Sửa đề thi</h2>
                <button
                  className={styles.modalClose}
                  onClick={() => {
                    modals.edit.close();
                    setEditingExam(null);
                    editForm.resetForm();
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line
                      x1="18"
                      y1="6"
                      x2="6"
                      y2="18"
                    ></line>
                    <line
                      x1="6"
                      y1="6"
                      x2="18"
                      y2="18"
                    ></line>
                  </svg>
                </button>
              </div>

              <form
                onSubmit={handleUpdateSubmit}
                className={styles.modalForm}
              >
                <div className={styles.formGroup}>
                  <label htmlFor="editTitle">Tiêu đề</label>
                  <input
                    type="text"
                    id="editTitle"
                    name="title"
                    value={editForm.values.title || ""}
                    onChange={(e) =>
                      editForm.setFieldValue(
                        "title",
                        e.target.value
                      )
                    }
                    placeholder="Nhập tiêu đề đề thi"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editDescription">
                    Mô tả
                  </label>
                  <textarea
                    id="editDescription"
                    name="description"
                    value={
                      editForm.values.description || ""
                    }
                    onChange={(e) =>
                      editForm.setFieldValue(
                        "description",
                        e.target.value
                      )
                    }
                    placeholder="Nhập mô tả đề thi"
                    rows={4}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editType">
                    Loại đề thi
                  </label>
                  <select
                    id="editType"
                    name="type"
                    value={
                      editForm.values.type || "reading"
                    }
                    onChange={(e) =>
                      editForm.setFieldValue(
                        "type",
                        e.target.value as
                          | "reading"
                          | "listening"
                      )
                    }
                  >
                    <option value="reading">
                      Reading (Đọc hiểu)
                    </option>
                    <option value="listening">
                      Listening (Nghe hiểu)
                    </option>
                  </select>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="editDuration">
                      Thời gian (phút)
                    </label>
                    <input
                      type="number"
                      id="editDuration"
                      name="duration"
                      value={editForm.values.duration || ""}
                      onChange={(e) =>
                        editForm.setFieldValue(
                          "duration",
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value)
                        )
                      }
                      min={1}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="editTotalQuestions">
                      Số câu hỏi
                    </label>
                    <input
                      type="number"
                      id="editTotalQuestions"
                      name="totalQuestions"
                      value={
                        editForm.values.totalQuestions || ""
                      }
                      onChange={(e) =>
                        editForm.setFieldValue(
                          "totalQuestions",
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value)
                        )
                      }
                      min={0}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editIsActive">
                    Trạng thái
                  </label>
                  <select
                    id="editIsActive"
                    name="isActive"
                    value={
                      editForm.values.isActive
                        ? "true"
                        : "false"
                    }
                    onChange={(e) =>
                      editForm.setFieldValue(
                        "isActive",
                        e.target.value === "true"
                      )
                    }
                  >
                    <option value="true">Hoạt động</option>
                    <option value="false">
                      Không hoạt động
                    </option>
                  </select>
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => {
                      modals.edit.close();
                      setEditingExam(null);
                      editForm.resetForm();
                    }}
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    className={styles.submitButton}
                    disabled={isUpdating}
                    onClick={handleUpdateSubmit}
                  >
                    {isUpdating
                      ? "Đang cập nhật..."
                      : "Cập nhật"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal xác nhận xóa */}
        {modals.delete.isOpen && deletingExamId && (
          <div
            className={styles.modalOverlay}
            onClick={() => {
              modals.delete.close();
              setDeletingExamId(null);
            }}
          >
            <div
              className={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2>Xác nhận xóa đề thi</h2>
                <button
                  className={styles.modalClose}
                  onClick={() => {
                    modals.delete.close();
                    setDeletingExamId(null);
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line
                      x1="18"
                      y1="6"
                      x2="6"
                      y2="18"
                    ></line>
                    <line
                      x1="6"
                      y1="6"
                      x2="18"
                      y2="18"
                    ></line>
                  </svg>
                </button>
              </div>
              <div className={styles.modalContent}>
                <p>
                  Bạn có chắc chắn muốn xóa đề thi{" "}
                  <strong>
                    {exams.find(
                      (e) => e.id === deletingExamId
                    )?.title || "này"}
                  </strong>
                  ?
                </p>
                <p>Hành động này không thể hoàn tác.</p>
              </div>
              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    modals.delete.close();
                    setDeletingExamId(null);
                  }}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Đang xóa..." : "Xóa"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Modal */}
        <SuccessModal
          isOpen={showSuccessModal}
          message={successMessage}
          onClose={() => setShowSuccessModal(false)}
          autoClose={true}
          autoCloseDelay={2000}
        />

        {/* Error Modal */}
        <ErrorModal
          isOpen={showErrorModal}
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
          autoClose={true}
          autoCloseDelay={3000}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminExams;
