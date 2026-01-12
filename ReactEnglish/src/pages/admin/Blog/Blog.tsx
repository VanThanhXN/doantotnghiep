import React, { useState, useEffect } from "react";
import AdminLayout from "../../../components/admin/Layout/Layout";
import Pagination from "../../../components/common/Pagination/Pagination";
import { useModals } from "../../../hooks/useModal";
import { usePagination } from "../../../hooks/usePagination";
import { useImageUpload } from "../../../hooks/useImageUpload";
import {
  getAllBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  type Blog as BlogFromAPI,
} from "../../../services/blogService";
import styles from "./Blog.module.css";

export interface BlogPost {
  id: number;
  title: string;
  excerpt?: string;
  content?: string;
  image?: string;
  category?: string;
  author?: string;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
  isPublished?: boolean;
}

// Helper function để map Blog từ API sang BlogPost
const mapBlogToBlogPost = (blog: BlogFromAPI): BlogPost => {
  // Xử lý image URL
  let imageUrl = blog.image || "";
  if (imageUrl && !imageUrl.startsWith("http") && !imageUrl.startsWith("/")) {
    // Nếu là filename, tạo full URL
    // Backend serve static files tại /uploads/img/
    imageUrl = `/uploads/img/${imageUrl}`;
  } else if (
    imageUrl &&
    !imageUrl.startsWith("http") &&
    imageUrl.startsWith("/uploads")
  ) {
    // Đã có /uploads rồi, giữ nguyên
    imageUrl = imageUrl;
  }

  return {
    id: blog.id,
    title: blog.title,
    excerpt: blog.excerpt || undefined,
    content: blog.content,
    image: imageUrl || undefined,
    category: blog.tag,
    author: blog.author?.name || undefined,
    date: blog.createdAt
      ? new Date(blog.createdAt).toLocaleDateString("vi-VN")
      : undefined,
    createdAt: blog.createdAt,
    updatedAt: blog.updatedAt,
    isPublished: blog.isPublished,
  };
};

const AdminBlog: React.FC = () => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modal management
  const modals = useModals(["create", "edit", "delete", "view"] as const);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [viewingPost, setViewingPost] = useState<BlogPost | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form data
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    image: "",
  });

  // Image upload
  const imageUpload = useImageUpload();

  // Load blogs từ API
  const loadBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllBlogs();
      const blogs = response.data || [];
      const mappedBlogs = blogs.map(mapBlogToBlogPost);
      setBlogPosts(mappedBlogs);
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi tải danh sách blogs");
      console.error("Error loading blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  // Pagination
  const itemsPerPage = 8;
  const pagination = usePagination({
    items: blogPosts,
    itemsPerPage,
  });

  const handleViewClick = (post: BlogPost) => {
    setViewingPost(post);
    modals.view.open();
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError(null);

      await createBlog({
        title: formData.title,
        excerpt: formData.excerpt || undefined,
        content: formData.content,
        category: formData.category,
        image: imageUpload.imageFile || null,
      });

      // Reload blogs sau khi tạo thành công
      await loadBlogs();
      modals.create.close();
      resetForm();
      imageUpload.reset();
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi tạo blog");
      console.error("Error creating blog:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      excerpt: post.excerpt || "",
      content: post.content || "",
      category: post.category || "",
      image: post.image || "",
    });
    // Set preview image nếu có
    if (post.image) {
      imageUpload.setImagePreview(post.image);
    } else {
      imageUpload.reset();
    }
    modals.edit.open();
  };

  const handleUpdatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError(null);

      await updateBlog(editingPost.id, {
        title: formData.title,
        excerpt: formData.excerpt || undefined,
        content: formData.content,
        category: formData.category,
        image: imageUpload.imageFile || null,
      });

      // Reload blogs sau khi cập nhật thành công
      await loadBlogs();
      modals.edit.close();
      setEditingPost(null);
      resetForm();
      imageUpload.reset();
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi cập nhật blog");
      console.error("Error updating blog:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (postId: number) => {
    setDeletingPostId(postId);
    modals.delete.open();
  };

  const handleDeleteConfirm = async () => {
    if (!deletingPostId || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError(null);

      await deleteBlog(deletingPostId);

      // Reload blogs sau khi xóa thành công
      await loadBlogs();
      modals.delete.close();
      setDeletingPostId(null);
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi xóa blog");
      console.error("Error deleting blog:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      excerpt: "",
      content: "",
      category: "",
      image: "",
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("vi-VN");
    } catch {
      return dateString;
    }
  };

  const openCreateModal = () => {
    resetForm();
    imageUpload.reset();
    modals.create.open();
  };

  const closeCreateModal = () => {
    modals.create.close();
    resetForm();
    imageUpload.reset();
  };

  const closeEditModal = () => {
    modals.edit.close();
    setEditingPost(null);
    resetForm();
    imageUpload.reset();
  };

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Quản lý bài viết</h1>
          <div className={styles.headerButtons}>
            <button onClick={openCreateModal} className={styles.createButton}>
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
              Tạo bài viết mới
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: "12px 16px",
              backgroundColor: "#fee2e2",
              color: "#dc2626",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "48px",
              color: "#6b7280",
            }}
          >
            Đang tải...
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tiêu đề</th>
                    <th>Danh mục</th>
                    <th>Tác giả</th>
                    <th>Ngày đăng</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className={styles.empty}>
                        Chưa có bài viết nào. Hãy tạo bài viết mới.
                      </td>
                    </tr>
                  ) : (
                    pagination.paginatedItems.map((post) => (
                      <tr key={post.id}>
                        <td>{post.id}</td>
                        <td>
                          <div className={styles.titleCell}>
                            {post.image && (
                              <img
                                src={post.image}
                                alt={post.title}
                                className={styles.thumbnail}
                              />
                            )}
                            <span>{post.title}</span>
                          </div>
                        </td>
                        <td>{post.category || "-"}</td>
                        <td>{post.author || "-"}</td>
                        <td>{formatDate(post.date || post.createdAt)}</td>
                        <td>
                          <span
                            className={`${styles.status} ${
                              post.isPublished
                                ? styles.statusPublished
                                : styles.statusDraft
                            }`}
                          >
                            {post.isPublished ? "Đã xuất bản" : "Bản nháp"}
                          </span>
                        </td>
                        <td className={styles.actionsCell}>
                          <div className={styles.actionButtons}>
                            <button
                              onClick={() => handleViewClick(post)}
                              className={styles.viewLink}
                            >
                              Xem
                            </button>
                            <button
                              onClick={() => handleEditClick(post)}
                              className={styles.editButton}
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteClick(post.id)}
                              className={styles.deleteButton}
                              disabled={isSubmitting}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {blogPosts.length > 0 && (
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={(page) => {
                  pagination.setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                showInfo={true}
                totalItems={pagination.totalItems}
                itemsPerPage={pagination.itemsPerPage}
                startIndex={pagination.startIndex}
                endIndex={pagination.endIndex}
              />
            )}
          </>
        )}

        {/* Modal tạo bài viết */}
        {modals.create.isOpen && (
          <div className={styles.modalOverlay} onClick={closeCreateModal}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Tạo bài viết mới</h2>
                <button
                  className={styles.modalClose}
                  onClick={closeCreateModal}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>

              <form onSubmit={handleCreatePost} className={styles.modalForm}>
                <div className={styles.formGroup}>
                  <label htmlFor="title">Tiêu đề *</label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    placeholder="Nhập tiêu đề bài viết"
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="excerpt">Mô tả ngắn</label>
                  <textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) =>
                      setFormData({ ...formData, excerpt: e.target.value })
                    }
                    placeholder="Nhập mô tả ngắn"
                    rows={3}
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="content">Nội dung</label>
                  <textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    placeholder="Nhập nội dung bài viết (có thể copy paste từ Word, Google Docs...)"
                    rows={10}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "15px",
                      fontFamily: "inherit",
                      lineHeight: "1.6",
                      resize: "vertical",
                    }}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="category">Danh mục</label>
                  <input
                    type="text"
                    id="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    placeholder="VD: Học tập, IELTS..."
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="image">Ảnh đại diện</label>
                  <input
                    type="file"
                    id="image"
                    accept="image/*"
                    onChange={imageUpload.handleImageChange}
                    disabled={isSubmitting}
                  />
                  {imageUpload.imagePreview && (
                    <div className={styles.imagePreview}>
                      <img src={imageUpload.imagePreview} alt="Preview" />
                      <button
                        type="button"
                        onClick={() => {
                          imageUpload.handleRemoveImage();
                        }}
                        className={styles.removeImageButton}
                        disabled={isSubmitting}
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={closeCreateModal}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Đang tạo..." : "Tạo bài viết"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal sửa bài viết */}
        {modals.edit.isOpen && editingPost && (
          <div className={styles.modalOverlay} onClick={closeEditModal}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Sửa bài viết</h2>
                <button className={styles.modalClose} onClick={closeEditModal}>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>

              <form onSubmit={handleUpdatePost} className={styles.modalForm}>
                <div className={styles.formGroup}>
                  <label htmlFor="editTitle">Tiêu đề *</label>
                  <input
                    type="text"
                    id="editTitle"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    placeholder="Nhập tiêu đề bài viết"
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editExcerpt">Mô tả ngắn</label>
                  <textarea
                    id="editExcerpt"
                    value={formData.excerpt}
                    onChange={(e) =>
                      setFormData({ ...formData, excerpt: e.target.value })
                    }
                    placeholder="Nhập mô tả ngắn"
                    rows={3}
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editContent">Nội dung</label>
                  <textarea
                    id="editContent"
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    placeholder="Nhập nội dung bài viết (có thể copy paste từ Word, Google Docs...)"
                    rows={10}
                    disabled={isSubmitting}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "15px",
                      fontFamily: "inherit",
                      lineHeight: "1.6",
                      resize: "vertical",
                    }}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editCategory">Danh mục</label>
                  <input
                    type="text"
                    id="editCategory"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    placeholder="VD: Học tập, IELTS..."
                    disabled={isSubmitting}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="editImage">Ảnh đại diện</label>
                  <input
                    type="file"
                    id="editImage"
                    accept="image/*"
                    onChange={imageUpload.handleImageChange}
                    disabled={isSubmitting}
                  />
                  {imageUpload.imagePreview && (
                    <div className={styles.imagePreview}>
                      <img src={imageUpload.imagePreview} alt="Preview" />
                      <button
                        type="button"
                        onClick={() => {
                          imageUpload.handleRemoveImage();
                        }}
                        className={styles.removeImageButton}
                        disabled={isSubmitting}
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={closeEditModal}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Đang cập nhật..." : "Cập nhật"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal xác nhận xóa */}
        {modals.delete.isOpen && deletingPostId && (
          <div
            className={styles.modalOverlay}
            onClick={() => {
              modals.delete.close();
              setDeletingPostId(null);
            }}
          >
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Xác nhận xóa bài viết</h2>
                <button
                  className={styles.modalClose}
                  onClick={() => {
                    modals.delete.close();
                    setDeletingPostId(null);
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
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div className={styles.modalContent}>
                <p>
                  Bạn có chắc chắn muốn xóa bài viết{" "}
                  <strong>
                    {blogPosts.find((p) => p.id === deletingPostId)?.title ||
                      "này"}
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
                    setDeletingPostId(null);
                  }}
                  disabled={isSubmitting}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={handleDeleteConfirm}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Đang xóa..." : "Xóa"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal xem bài viết */}
        {modals.view.isOpen && viewingPost && (
          <div
            className={styles.modalOverlay}
            onClick={() => {
              modals.view.close();
              setViewingPost(null);
            }}
          >
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>{viewingPost.title}</h2>
                <button
                  className={styles.modalClose}
                  onClick={() => {
                    modals.view.close();
                    setViewingPost(null);
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div className={styles.modalContent}>
                {viewingPost.image && (
                  <img
                    src={viewingPost.image}
                    alt={viewingPost.title}
                    className={styles.viewImage}
                  />
                )}
                <div className={styles.viewMeta}>
                  {viewingPost.category && (
                    <span className={styles.viewCategory}>
                      {viewingPost.category}
                    </span>
                  )}
                  {viewingPost.author && (
                    <span className={styles.viewAuthor}>
                      Tác giả: {viewingPost.author}
                    </span>
                  )}
                  {viewingPost.date && (
                    <span className={styles.viewDate}>{viewingPost.date}</span>
                  )}
                </div>
                {viewingPost.excerpt && (
                  <p className={styles.viewExcerpt}>{viewingPost.excerpt}</p>
                )}
                {viewingPost.content && (
                  <div className={styles.viewContent}>
                    {viewingPost.content}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBlog;
