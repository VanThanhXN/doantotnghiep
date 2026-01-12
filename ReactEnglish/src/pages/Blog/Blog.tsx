import React, { useState, useEffect, useMemo } from "react";
import BlogCard from "../../components/common/BlogCard/BlogCard";
import type { BlogPost } from "../../components/common/BlogCard/BlogCard";
import {
  getAllBlogs,
  type Blog as BlogFromAPI,
} from "../../services/blogService";
import styles from "./Blog.module.css";

// Helper function để map Blog từ API sang BlogPost
const mapBlogToBlogPost = (blog: BlogFromAPI): BlogPost => {
  // Xử lý image URL
  let imageUrl = blog.image || "";
  if (imageUrl && !imageUrl.startsWith("http") && !imageUrl.startsWith("/")) {
    // Nếu là filename, tạo full URL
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
    image: imageUrl || undefined,
    category: blog.tag || undefined,
    author: blog.author?.name || undefined,
    date: blog.createdAt
      ? new Date(blog.createdAt).toLocaleDateString("vi-VN")
      : undefined,
  };
};

const Blog: React.FC = () => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Load blogs từ API
  useEffect(() => {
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

    loadBlogs();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    blogPosts.forEach((post) => {
      if (post.category) {
        cats.add(post.category);
      }
    });
    return ["all", ...Array.from(cats).sort()];
  }, [blogPosts]);

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || post.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [blogPosts, searchQuery, selectedCategory]);

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroBackground} />
        <div className={styles.heroGradient} />
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Bài Viết</h1>
          <p className={styles.heroSubtitle}>
            Khám phá các bài viết hữu ích về học tiếng Anh, tips và phương pháp
            học hiệu quả
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={styles.filtersSection}>
        <div className={styles.searchWrapper}>
          <svg
            className={styles.searchIcon}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Tìm kiếm bài viết..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>Danh mục:</span>
          <div className={styles.filterButtons}>
            {categories.map((category) => (
              <button
                key={category}
                className={`${styles.filterButton} ${
                  selectedCategory === category ? styles.active : ""
                }`}
                onClick={() => setSelectedCategory(category)}
                disabled={loading}
              >
                {category === "all" ? "Tất cả" : category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "24px",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              backgroundColor: "#fee2e2",
              color: "#dc2626",
              borderRadius: "8px",
            }}
          >
            {error}
          </div>
        </div>
      )}

      {/* Results Info */}
      {!loading && !error && (
        <div className={styles.resultsInfo}>
          <h2 className={styles.resultsTitle}>
            Tìm thấy {filteredPosts.length} bài viết
          </h2>
        </div>
      )}

      {/* Blog Grid */}
      <div className={styles.blogSection}>
        {loading ? (
          <div className={styles.emptyState}>
            <div
              style={{
                fontSize: "18px",
                color: "#64748b",
              }}
            >
              Đang tải...
            </div>
          </div>
        ) : error ? (
          <div className={styles.emptyState}>
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ color: "#ef4444" }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className={styles.emptyText}>Không thể tải danh sách bài viết</p>
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className={styles.blogGrid}>
            {filteredPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <p className={styles.emptyText}>Không tìm thấy bài viết nào</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
