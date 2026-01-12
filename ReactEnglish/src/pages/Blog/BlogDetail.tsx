import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBlogById, type Blog as BlogFromAPI } from "../../services/blogService";
import styles from "./BlogDetail.module.css";

const BlogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<BlogFromAPI | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadBlog = async () => {
      if (!id) {
        setError("Blog ID không hợp lệ");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await getBlogById(parseInt(id));
        if (response.data) {
          setBlog(response.data);
        } else {
          setError("Không tìm thấy bài viết");
        }
      } catch (err: any) {
        setError(err.message || "Có lỗi xảy ra khi tải bài viết");
        console.error("Error loading blog:", err);
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id]);

  // Xử lý image URL
  const getImageUrl = (image?: string | null): string | undefined => {
    if (!image) return undefined;
    if (image.startsWith("http")) return image;
    if (image.startsWith("/uploads")) return image;
    return `/uploads/img/${image}`;
  };

  // Format date
  const formatDate = (dateString?: string): string => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div>Đang tải...</div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Không tìm thấy bài viết</h2>
          <p>{error || "Bài viết không tồn tại hoặc đã bị xóa"}</p>
          <button onClick={() => navigate("/blog")} className={styles.backButton}>
            Quay lại danh sách bài viết
          </button>
        </div>
      </div>
    );
  }

  const imageUrl = getImageUrl(blog.image);

  return (
    <div className={styles.container}>
      <article className={styles.article}>
        {/* Tiêu đề */}
        <header className={styles.header}>
          <h1 className={styles.title}>{blog.title}</h1>
        </header>

        {/* Ảnh căn giữa */}
        {imageUrl && (
          <div className={styles.imageWrapper}>
            <img src={imageUrl} alt={blog.title} className={styles.image} />
          </div>
        )}

        {/* Nội dung bài viết */}
        <div className={styles.content}>
          {blog.excerpt && (
            <p className={styles.excerpt}>{blog.excerpt}</p>
          )}
          <div
            className={styles.body}
            dangerouslySetInnerHTML={{
              __html: blog.content,
            }}
          />
        </div>

        {/* Ngày đăng và Tác giả - căn phải */}
        <footer className={styles.footer}>
          <div className={styles.meta}>
            {blog.author && (
              <div className={styles.author}>
                <span className={styles.metaLabel}>Tác giả:</span>
                <span className={styles.metaValue}>{blog.author.name}</span>
              </div>
            )}
            {blog.createdAt && (
              <div className={styles.date}>
                <span className={styles.metaLabel}>Ngày đăng:</span>
                <span className={styles.metaValue}>{formatDate(blog.createdAt)}</span>
              </div>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
};

export default BlogDetail;

