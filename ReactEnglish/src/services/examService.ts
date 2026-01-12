import apiClient from "./apiClient";

/**
 * Interface cho Exam Package (dành cho user)
 */
export interface ExamPackage {
  id: number;
  title: string;
  description: string;
  totalQuestions: number;
  duration: number;
  type?: "reading" | "listening";
  isActive?: boolean;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Interface cho Question trong exam
 */
export interface Question {
  id: number;
  examId: number;
  questionText: string;
  orderNumber: number;
  explanation?: string;
  audioUrl?: string;
  transcript?: string;
  showTranscript?: boolean;
  createdAt?: string;
  answers: Answer[];
}

/**
 * Interface cho Answer
 */
export interface Answer {
  id: number;
  questionId: number;
  answerText: string;
  option: string;
  isCorrect: boolean;
  explanation?: string;
}

/**
 * Interface cho Exam Attempt (khi user bắt đầu làm bài)
 */
export interface ExamAttempt {
  id: number;
  examId: number;
  userId: number;
  startTime: string;
  endTime?: string;
  score?: number;
  totalQuestions: number;
  correctAnswers?: number;
  status: "in_progress" | "completed" | "expired";
  createdAt: string;
  // Server trả về khi start/resume exam
  isResumed?: boolean;
  remainingSeconds?: number;
  savedAnswers?: { [questionId: number]: number };
  exam?: {
    title: string;
    duration: number;
    type?: "reading" | "listening";
    questions: Array<{
      id: number;
      questionText: string;
      audioUrl?: string;
      transcript?: string;
      showTranscript?: boolean;
      answers: Array<{
        id: number;
        option: string;
        answerText: string;
      }>;
    }>;
  };
}

/**
 * Interface cho User Answer
 */
export interface UserAnswer {
  id: number;
  attemptId: number;
  questionId: number;
  answerId: number;
  isCorrect?: boolean;
  createdAt: string;
}

/**
 * Interface cho Exam Result
 */
export interface ExamResult {
  attemptId: number;
  examId: number;
  examTitle: string;
  score: number;
  totalMarks: number; // Điểm tối đa của đề thi
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  percentage: number;
  timeTaken: number; // in seconds
  startTime: string;
  endTime: string;
  answers: {
    questionId: number;
    questionText: string;
    selectedAnswerId?: number;
    selectedAnswerText?: string;
    correctAnswerId: number;
    correctAnswerText?: string;
    isCorrect: boolean;
    explanation?: string;
    allAnswers?: {
      id: number;
      option: string;
      answerText: string;
      isCorrect: boolean;
    }[];
  }[];
}

/**
 * Response từ API start exam
 */
export interface StartExamResponse {
  success: boolean;
  data?: ExamAttempt;
  message?: string;
}

/**
 * Response từ API submit answer
 */
export interface SubmitAnswerResponse {
  success: boolean;
  data?: UserAnswer;
  message?: string;
}

/**
 * Response từ API submit exam
 */
export interface SubmitExamResponse {
  success: boolean;
  data?: ExamResult;
  message?: string;
}

/**
 * Response từ API get exam result
 */
export interface GetExamResultResponse {
  success: boolean;
  data?: ExamResult;
  message?: string;
}

/**
 * Response từ API lấy danh sách exam packages
 */
export interface GetExamPackagesResponse {
  success: boolean;
  data?: ExamPackage[];
  message?: string;
}

/**
 * Response từ API lấy thông tin exam package theo ID
 */
export interface GetExamPackageByIdResponse {
  success: boolean;
  data?: ExamPackageDetail;
  message?: string;
}

/**
 * Interface cho Exam Package Detail (có thêm questions)
 */
export interface ExamPackageDetail extends ExamPackage {
  questions: Question[];
}

/**
 * Lấy danh sách tất cả exam packages (dành cho user)
 * @returns GetExamPackagesResponse với danh sách exam packages
 */
export const getExamPackages =
  async (): Promise<GetExamPackagesResponse> => {
    try {
      const response = await apiClient.get<
        GetExamPackagesResponse | any
      >("/exam/get-all-exam");

      // Xử lý response - API có thể trả về format khác nhau
      if (response.data) {
        // Nếu response.data đã có cấu trúc {success, data, message}
        if (
          response.data.success !== undefined &&
          response.data.data
        ) {
          // Kiểm tra nếu data là mảng
          if (Array.isArray(response.data.data)) {
            return response.data as GetExamPackagesResponse;
          }
          // Nếu data có exams array
          if (
            response.data.data.exams &&
            Array.isArray(response.data.data.exams)
          ) {
            return {
              success: response.data.success,
              data: response.data.data.exams,
              message: response.data.message,
            };
          }
        }
        // Nếu response.data là mảng trực tiếp
        if (Array.isArray(response.data)) {
          return {
            success: true,
            data: response.data,
          };
        }
        // Nếu response.data là object có data.exams
        if (
          response.data.data &&
          Array.isArray(response.data.data)
        ) {
          return {
            success: true,
            data: response.data.data,
          };
        }
        // Nếu response.data là object có exams array
        if (
          response.data.exams &&
          Array.isArray(response.data.exams)
        ) {
          return {
            success: true,
            data: response.data.exams,
          };
        }
      }

      // Fallback: trả về response.data nếu không match format nào
      return response.data as GetExamPackagesResponse;
    } catch (error: any) {
      console.error("Error fetching exam packages:", error);
      // Xử lý lỗi và trả về response lỗi
      if (error.response) {
        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          `Lỗi ${error.response.status}: ${error.response.statusText}`;
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error(
          "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
        );
      } else {
        throw new Error(
          error.message ||
            "Có lỗi xảy ra khi lấy danh sách đề thi"
        );
      }
    }
  };

/**
 * Lấy thông tin exam package theo ID (dành cho user)
 * @param examId - ID của exam package cần lấy
 * @returns GetExamPackageByIdResponse với thông tin exam package
 */
export const getExamPackageById = async (
  examId: number
): Promise<GetExamPackageByIdResponse> => {
  try {
    const response = await apiClient.get<
      GetExamPackageByIdResponse | any
    >(`/exam/exam-by-id/${examId}`);

    // Xử lý response - API có thể trả về format khác nhau
    if (response.data) {
      // Nếu response.data đã có cấu trúc {success, data, message}
      if (response.data.success !== undefined) {
        return response.data as GetExamPackageByIdResponse;
      }
      // Nếu response.data là exam object trực tiếp
      if (response.data.id && response.data.title) {
        return {
          success: true,
          data: response.data as ExamPackageDetail,
        };
      }
    }

    // Fallback: trả về response.data nếu không match format nào
    return response.data as GetExamPackageByIdResponse;
  } catch (error: any) {
    console.error("Error fetching exam package:", error);
    // Xử lý lỗi
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(
        error.message ||
          "Có lỗi xảy ra khi lấy thông tin đề thi"
      );
    }
  }
};
// ==================== USER EXAM ACTIONS ====================

/**
 * Bắt đầu làm bài thi - Tạo một attempt mới
 * @param examId - ID của exam cần làm
 * @returns StartExamResponse với thông tin attempt
 */
export const startExam = async (
  examId: number
): Promise<StartExamResponse> => {
  try {
    const response =
      await apiClient.post<StartExamResponse>(
        `/exam/exams/${examId}/start`
      );

    if (response.data) {
      return response.data;
    }

    return {
      success: true,
      data: response.data as any,
    };
  } catch (error: any) {
    console.error("Error starting exam:", error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(
        error.message || "Có lỗi xảy ra khi bắt đầu bài thi"
      );
    }
  }
};

/**
 * Submit câu trả lời cho một câu hỏi
 * @param attemptId - ID của attempt
 * @param questionId - ID của câu hỏi
 * @param answerId - ID của câu trả lời được chọn
 * @returns SubmitAnswerResponse
 */
export const submitAnswer = async (
  attemptId: number,
  questionId: number,
  answerId: number
): Promise<SubmitAnswerResponse> => {
  try {
    const response =
      await apiClient.post<SubmitAnswerResponse>(
        `/exam/attempts/${attemptId}/answers`,
        { questionId, answerId }
      );

    if (response.data) {
      return response.data;
    }

    return {
      success: true,
      data: response.data as any,
    };
  } catch (error: any) {
    console.error("Error submitting answer:", error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error("Không thể kết nối đến server.");
    } else {
      throw new Error(
        error.message || "Có lỗi xảy ra khi gửi câu trả lời"
      );
    }
  }
};

/**
 * Nộp bài thi - Kết thúc attempt và tính điểm
 * @param attemptId - ID của attempt cần nộp
 * @returns SubmitExamResponse với kết quả bài thi
 */
export const submitExam = async (
  attemptId: number
): Promise<SubmitExamResponse> => {
  try {
    const response =
      await apiClient.post<SubmitExamResponse>(
        `/exam/attempts/${attemptId}/submit`
      );

    if (response.data) {
      return response.data;
    }

    return {
      success: true,
      data: response.data as any,
    };
  } catch (error: any) {
    console.error("Error submitting exam:", error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error("Không thể kết nối đến server.");
    } else {
      throw new Error(
        error.message || "Có lỗi xảy ra khi nộp bài thi"
      );
    }
  }
};

// Response cho getAttemptStatus
export interface AttemptStatusResponse {
  success: boolean;
  data?: {
    status: string;
    isCompleted: boolean;
  };
  message?: string;
}

/**
 * Kiểm tra trạng thái attempt
 * @param attemptId - ID của attempt cần kiểm tra
 * @returns AttemptStatusResponse với trạng thái
 */
export const getAttemptStatus = async (
  attemptId: number
): Promise<AttemptStatusResponse> => {
  try {
    const response =
      await apiClient.get<AttemptStatusResponse>(
        `/exam/attempts/${attemptId}/status`
      );
    return response.data;
  } catch (error: any) {
    console.error("Error getting attempt status:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Không thể kiểm tra trạng thái",
    };
  }
};

/**
 * Lấy kết quả bài thi
 * @param attemptId - ID của attempt cần lấy kết quả
 * @returns GetExamResultResponse với kết quả chi tiết
 */
export const getExamResult = async (
  attemptId: number
): Promise<GetExamResultResponse> => {
  try {
    const response =
      await apiClient.get<GetExamResultResponse>(
        `/exam/attempts/${attemptId}/result`
      );

    if (response.data) {
      return response.data;
    }

    return {
      success: true,
      data: response.data as any,
    };
  } catch (error: any) {
    console.error("Error getting exam result:", error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error("Không thể kết nối đến server.");
    } else {
      throw new Error(
        error.message ||
          "Có lỗi xảy ra khi lấy kết quả bài thi"
      );
    }
  }
};

// =================== HISTORY API =================== //

/**
 * Interface cho lịch sử thi
 */
export interface ExamHistoryItem {
  attemptId: number;
  examId: number;
  examName: string;
  examType: "reading" | "listening";
  date: string;
  score: number;
  timeSpent: string;
  timeSpentSeconds: number;
  status: string;
}

export interface ExamHistoryDetail extends ExamHistoryItem {
  percentage: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  answers: {
    questionId: number;
    questionText: string;
    selectedAnswerId: number;
    selectedAnswerText: string;
    isCorrect: boolean;
    allAnswers: {
      id: number;
      option: string;
      answerText: string;
      isCorrect: boolean;
    }[];
  }[];
}

export interface GetHistoryResponse {
  success: boolean;
  data?: ExamHistoryItem[];
  message?: string;
}

export interface GetHistoryByIdResponse {
  success: boolean;
  data?: ExamHistoryDetail;
  message?: string;
}

/**
 * Lấy lịch sử thi của user hiện tại
 */
export const getExamHistory =
  async (): Promise<GetHistoryResponse> => {
    try {
      const response =
        await apiClient.get<GetHistoryResponse>(
          "/exam/history"
        );
      return response.data;
    } catch (error: any) {
      console.error("Error getting exam history:", error);
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Không thể tải lịch sử thi",
      };
    }
  };

/**
 * Lấy chi tiết lịch sử thi theo attemptId
 */
export const getHistoryById = async (
  attemptId: number
): Promise<GetHistoryByIdResponse> => {
  try {
    const response =
      await apiClient.get<GetHistoryByIdResponse>(
        `/exam/history/${attemptId}`
      );
    return response.data;
  } catch (error: any) {
    console.error("Error getting history by id:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Không thể tải chi tiết lịch sử",
    };
  }
};

/**
 * Xóa lịch sử thi theo attemptId
 */
export const deleteExamHistory = async (
  attemptId: number
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClient.delete(
      `/exam/history/${attemptId}`
    );
    return response.data;
  } catch (error: any) {
    console.error("Error deleting exam history:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Không thể xóa lịch sử",
    };
  }
};
