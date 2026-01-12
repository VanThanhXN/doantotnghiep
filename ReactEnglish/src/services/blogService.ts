import { API_ENDPOINTS } from "../constants/api";
import apiClient from "./apiClient";

/**
 * Interface cho Blog từ backend
 */
export interface Blog {
  id: number;
  tag: string;
  title: string;
  excerpt?: string | null;
  content: string;
  image?: string | null;
  isPublished: boolean;
  author?: {
    id: string;
    name: string;
    email: string;
    photo?: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Response từ API lấy danh sách blogs
 */
export interface GetAllBlogsResponse {
  status?: string;
  results?: number;
  data?: Blog[];
  message?: string;
}

/**
 * Lấy tất cả blogs (public route)
 * @returns GetAllBlogsResponse với danh sách blogs
 */
export const getAllBlogs = async (): Promise<GetAllBlogsResponse> => {
  try {
    const response = await apiClient.get<Blog[] | GetAllBlogsResponse>(
      API_ENDPOINTS.GET_ALL_BLOGS
    );

    // Xử lý cả hai trường hợp: API trả về mảng trực tiếp hoặc object có cấu trúc
    if (Array.isArray(response.data)) {
      return {
        status: "success",
        data: response.data,
        results: response.data.length,
      };
    } else {
      return response.data as GetAllBlogsResponse;
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Lỗi kết nối: Có thể do CORS hoặc server không chạy. Vui lòng kiểm tra server và CORS settings."
        );
      }
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(error.message || "Có lỗi xảy ra khi lấy danh sách blogs");
    }
  }
};

/**
 * Response từ API lấy blog theo ID
 */
export interface GetBlogByIdResponse {
  status?: string;
  data?: Blog;
  message?: string;
}

/**
 * Lấy blog theo ID (public route)
 * @param blogId - ID của blog cần lấy
 * @returns GetBlogByIdResponse với thông tin blog
 */
export const getBlogById = async (
  blogId: number
): Promise<GetBlogByIdResponse> => {
  try {
    const response = await apiClient.get<Blog | GetBlogByIdResponse>(
      `${API_ENDPOINTS.GET_BLOG_BY_ID}/${blogId}`
    );

    // Xử lý cả hai trường hợp: API trả về blog trực tiếp hoặc object có cấu trúc
    if (response.data && !("status" in response.data)) {
      return {
        status: "success",
        data: response.data as Blog,
      };
    } else {
      return response.data as GetBlogByIdResponse;
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Lỗi kết nối: Có thể do CORS hoặc server không chạy. Vui lòng kiểm tra server và CORS settings."
        );
      }
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(error.message || "Có lỗi xảy ra khi lấy blog");
    }
  }
};

/**
 * Data để tạo blog mới
 */
export interface CreateBlogData {
  title: string;
  excerpt?: string;
  content: string;
  category: string;
  image?: File | null;
}

/**
 * Response từ API tạo blog mới
 */
export interface CreateBlogResponse {
  status?: string;
  data?: Blog;
  message?: string;
}

/**
 * Tạo blog mới (protected route - cần authentication)
 * @param blogData - Dữ liệu blog cần tạo
 * @returns CreateBlogResponse với thông tin blog vừa tạo
 */
export const createBlog = async (
  blogData: CreateBlogData
): Promise<CreateBlogResponse> => {
  try {
    // Tạo FormData nếu có file image
    const formData = new FormData();
    formData.append("title", blogData.title);
    formData.append("content", blogData.content);
    formData.append("category", blogData.category);
    
    if (blogData.excerpt) {
      formData.append("excerpt", blogData.excerpt);
    }
    
    if (blogData.image) {
      formData.append("image", blogData.image);
    }

    const response = await apiClient.post<Blog | CreateBlogResponse>(
      API_ENDPOINTS.CREATE_BLOG,
      formData
    );

    // Xử lý cả hai trường hợp: API trả về blog trực tiếp hoặc object có cấu trúc
    if (response.data && !("status" in response.data)) {
      return {
        status: "success",
        data: response.data as Blog,
      };
    } else {
      return response.data as CreateBlogResponse;
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Lỗi kết nối: Có thể do CORS hoặc server không chạy. Vui lòng kiểm tra server và CORS settings."
        );
      }
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(error.message || "Có lỗi xảy ra khi tạo blog");
    }
  }
};

/**
 * Data để cập nhật blog
 */
export interface UpdateBlogData {
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  image?: File | null;
}

/**
 * Response từ API cập nhật blog
 */
export interface UpdateBlogResponse {
  status?: string;
  data?: Blog;
  message?: string;
}

/**
 * Cập nhật blog (protected route - cần authentication)
 * @param blogId - ID của blog cần cập nhật
 * @param blogData - Dữ liệu blog cần cập nhật
 * @returns UpdateBlogResponse với thông tin blog đã cập nhật
 */
export const updateBlog = async (
  blogId: number,
  blogData: UpdateBlogData
): Promise<UpdateBlogResponse> => {
  try {
    // Tạo FormData nếu có file image hoặc bất kỳ field nào
    const formData = new FormData();
    
    if (blogData.title !== undefined) {
      formData.append("title", blogData.title);
    }
    if (blogData.content !== undefined) {
      formData.append("content", blogData.content);
    }
    if (blogData.excerpt !== undefined) {
      formData.append("excerpt", blogData.excerpt);
    }
    if (blogData.category !== undefined) {
      formData.append("category", blogData.category);
    }
    if (blogData.image) {
      formData.append("image", blogData.image);
    }

    const response = await apiClient.patch<Blog | UpdateBlogResponse>(
      `${API_ENDPOINTS.UPDATE_BLOG}/${blogId}`,
      formData
    );

    // Xử lý cả hai trường hợp: API trả về blog trực tiếp hoặc object có cấu trúc
    if (response.data && !("status" in response.data)) {
      return {
        status: "success",
        data: response.data as Blog,
      };
    } else {
      return response.data as UpdateBlogResponse;
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Lỗi kết nối: Có thể do CORS hoặc server không chạy. Vui lòng kiểm tra server và CORS settings."
        );
      }
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(error.message || "Có lỗi xảy ra khi cập nhật blog");
    }
  }
};

/**
 * Response từ API xóa blog
 */
export interface DeleteBlogResponse {
  status?: string;
  message?: string;
}

/**
 * Xóa blog (protected route - cần authentication)
 * @param blogId - ID của blog cần xóa
 * @returns DeleteBlogResponse với thông báo xóa thành công
 */
export const deleteBlog = async (
  blogId: number
): Promise<DeleteBlogResponse> => {
  try {
    const response = await apiClient.patch<DeleteBlogResponse>(
      `${API_ENDPOINTS.DELETE_BLOG}/${blogId}`
    );

    if (response.data) {
      return response.data as DeleteBlogResponse;
    } else {
      return {
        status: "success",
        message: "Blog deleted successfully",
      };
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Lỗi ${error.response.status}: ${error.response.statusText}`;
      throw new Error(errorMessage);
    } else if (error.request) {
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Lỗi kết nối: Có thể do CORS hoặc server không chạy. Vui lòng kiểm tra server và CORS settings."
        );
      }
      throw new Error(
        "Không thể kết nối đến server. Vui lòng kiểm tra server có đang chạy không."
      );
    } else {
      throw new Error(error.message || "Có lỗi xảy ra khi xóa blog");
    }
  }
};

