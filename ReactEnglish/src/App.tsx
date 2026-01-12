import { useState } from "react";
import { useLocation } from "react-router-dom";
import styles from "./App.module.css";
import Chat from "./components/Chat/Chat";
import Footer from "./components/common/Footer/Footer";
import Header from "./components/common/Header/Header";
import AppRouter from "./router";

function App() {
  const location = useLocation();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/forgot-password" ||
    location.pathname.startsWith("/reset-password") ||
    location.pathname === "/admin/login";

  // Kiểm tra trang admin (trừ login) - layout được xử lý trong từng component
  const isAdminPage =
    location.pathname.startsWith("/admin");
  const isAdminLoginPage =
    location.pathname === "/admin/login";

  // Kiểm tra trang exam take - ẩn footer
  const isExamTakePage =
    location.pathname.includes("/exams/") &&
    location.pathname.includes("/take");

  return (
    <div className={styles.app}>
      {!isAuthPage && !isAdminPage && <Header />}
      <main className={styles.main}>
        <AppRouter />
      </main>
      {!isAuthPage && !isAdminPage && <Footer />}

      {/* Chat component - chỉ hiển thị khi không phải trang auth hoặc admin */}
      {!isAuthPage && !isAdminPage && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            zIndex: 1000,
          }}
        >
          {!isChatOpen && (
            <button
              onClick={() => setIsChatOpen(true)}
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                background:
                  "linear-gradient(90deg,#6c5ce7,#a29bfe)",
                border: "none",
                color: "white",
                fontSize: "24px",
                cursor: "pointer",
                boxShadow:
                  "0 4px 12px rgba(108,92,231,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Open chat"
            >
              💬
            </button>
          )}
          {isChatOpen && (
            <Chat onClose={() => setIsChatOpen(false)} />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
