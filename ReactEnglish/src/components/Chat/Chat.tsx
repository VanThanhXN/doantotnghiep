import React, { useEffect, useRef, useState } from "react";
import { sendMessage } from "../../services/groqService";

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  time: number;
  role?: "user" | "assistant";
};

const styles: { [k: string]: React.CSSProperties } = {
  container: {
    width: 320,
    maxWidth: "calc(100vw - 40px)",
    height: 420,
    display: "flex",
    flexDirection: "column",
    background: "#f7f9fc",
    borderRadius: 12,
    boxShadow: "0 8px 24px rgba(22,32,60,0.12)",
    overflow: "hidden",
  },
  header: {
    padding: "12px 14px",
    background: "linear-gradient(90deg,#6c5ce7,#a29bfe)",
    color: "white",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "white",
    fontSize: "18px",
    cursor: "pointer",
    padding: "4px",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
  },
  messages: {
    flex: 1,
    padding: 12,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  bubbleBot: {
    alignSelf: "flex-start",
    background: "white",
    color: "#374151",
    padding: "12px 16px",
    borderRadius: "16px 16px 16px 4px",
    maxWidth: "85%",
    wordWrap: "break-word",
    whiteSpace: "pre-wrap",
    border: "1px solid #e5e7eb",
    fontSize: "14px",
    lineHeight: "1.5",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  bubbleUser: {
    alignSelf: "flex-end",
    background: "linear-gradient(90deg,#6c5ce7,#a29bfe)",
    color: "white",
    padding: "10px 14px",
    borderRadius: "16px 16px 4px 16px",
    maxWidth: "80%",
    wordWrap: "break-word",
    whiteSpace: "pre-wrap",
    fontSize: "14px",
    lineHeight: "1.4",
    boxShadow: "0 2px 8px rgba(108,92,231,0.2)",
  },
  meta: {
    fontSize: "11px",
    color: "#9ca3af",
    marginTop: 2,
    textAlign: "right",
  },
  inputRow: {
    display: "flex",
    gap: 8,
    padding: 10,
    borderTop: "1px solid #e6eef8",
    background: "white",
  },
  input: {
    flex: 1,
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid #dbeafc",
    outline: "none",
    fontSize: "14px",
  },
  sendBtn: {
    padding: "8px 16px",
    borderRadius: 8,
    border: "none",
    background: "linear-gradient(90deg,#6c5ce7,#a29bfe)",
    color: "white",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  loading: {
    alignSelf: "flex-start",
    background: "white",
    color: "#374151",
    padding: "12px 16px",
    borderRadius: "16px 16px 16px 4px",
    border: "1px solid #e5e7eb",
    fontSize: "14px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
};

function uid() {
  return Math.random().toString(36).substring(2, 9);
}

// Hàm format tin nhắn bot để có cấu trúc rõ ràng
const formatBotMessage = (text: string) => {
  return text.split("\n").map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return <br key={index} />;

    // Xử lý bullet points
    if (
      trimmed.startsWith("•") ||
      trimmed.startsWith("-") ||
      trimmed.startsWith("*")
    ) {
      return (
        <div
          key={index}
          style={{ marginLeft: "8px", marginBottom: "4px" }}
        >
          <span
            style={{ color: "#6c5ce7", marginRight: "6px" }}
          >
            •
          </span>
          {trimmed.substring(1).trim()}
        </div>
      );
    }

    // Xử lý numbered lists
    const numberMatch = trimmed.match(/^(\d+)\.\s*(.+)$/);
    if (numberMatch) {
      return (
        <div
          key={index}
          style={{ marginLeft: "8px", marginBottom: "4px" }}
        >
          <span
            style={{
              color: "#6c5ce7",
              marginRight: "6px",
              fontWeight: "bold",
            }}
          >
            {numberMatch[1]}.
          </span>
          {numberMatch[2]}
        </div>
      );
    }

    // Xử lý headers (dòng có dấu : ở cuối)
    if (trimmed.endsWith(":")) {
      return (
        <div
          key={index}
          style={{
            fontWeight: "bold",
            color: "#2d3748",
            marginTop: "8px",
            marginBottom: "4px",
          }}
        >
          {trimmed}
        </div>
      );
    }

    // Xử lý examples (dòng bắt đầu bằng "Ví dụ:" hoặc "Example:")
    if (
      trimmed.toLowerCase().startsWith("ví dụ:") ||
      trimmed.toLowerCase().startsWith("example:")
    ) {
      return (
        <div
          key={index}
          style={{
            backgroundColor: "#f7fafc",
            padding: "6px 10px",
            borderRadius: "6px",
            borderLeft: "3px solid #6c5ce7",
            margin: "6px 0",
            fontStyle: "italic",
          }}
        >
          <strong style={{ color: "#6c5ce7" }}>
            Ví dụ:
          </strong>{" "}
          {trimmed
            .substring(trimmed.indexOf(":") + 1)
            .trim()}
        </div>
      );
    }

    // Xử lý warnings hoặc notes
    if (
      trimmed.toLowerCase().includes("lưu ý:") ||
      trimmed.toLowerCase().includes("note:")
    ) {
      return (
        <div
          key={index}
          style={{
            backgroundColor: "#fff3cd",
            padding: "6px 10px",
            borderRadius: "6px",
            borderLeft: "3px solid #ffc107",
            margin: "6px 0",
            color: "#856404",
          }}
        >
          <strong>💡 Lưu ý:</strong>{" "}
          {trimmed
            .substring(trimmed.indexOf(":") + 1)
            .trim()}
        </div>
      );
    }

    // Dòng thông thường
    return (
      <div key={index} style={{ marginBottom: "2px" }}>
        {trimmed}
      </div>
    );
  });
};

const Chat: React.FC<{ onClose?: () => void }> = ({
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>(
    () => [
      {
        id: uid(),
        sender: "bot",
        text: "Xin chào! Tôi là trợ lý AI học tiếng Anh của bạn. Tôi có thể giúp bạn:\n\n• Học từ vựng và ngữ pháp\n• Luyện phát âm\n• Thực hành hội thoại\n• Sửa lỗi và đưa ra lời khuyên\n\nHãy hỏi tôi bất cứ điều gì về tiếng Anh nhé! 😊",
        time: Date.now(),
        role: "assistant",
      },
    ]
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop =
        listRef.current.scrollHeight;
    }
  }, [messages]);

  const sendQuery = async (text: string) => {
    const userMsg: Message = {
      id: uid(),
      sender: "user",
      text,
      time: Date.now(),
      role: "user",
    };
    setMessages((s) => [...s, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Get conversation history for context
      const conversationHistory = messages
        .filter((m) => m.role) // Only messages with role
        .map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.text,
          timestamp: new Date(m.time),
        }));

      const result = await sendMessage(
        text,
        conversationHistory
      );

      const botMsg: Message = {
        id: uid(),
        sender: "bot",
        text: result,
        time: Date.now(),
        role: "assistant",
      };
      setMessages((s) => [...s, botMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg: Message = {
        id: uid(),
        sender: "bot",
        text: "Xin lỗi, có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại.",
        time: Date.now(),
        role: "assistant",
      };
      setMessages((s) => [...s, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const t = input.trim();
    if (!t || loading) return;
    sendQuery(t);
  }

  return (
    <>
      <style>
        {`
          @keyframes bounce {
            0%, 80%, 100% {
              transform: scale(0);
            }
            40% {
              transform: scale(1);
            }
          }
        `}
      </style>
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.headerTitle}>
            AI English Assistant
          </div>
          {onClose && (
            <button
              style={styles.closeBtn}
              onClick={onClose}
              aria-label="Close chat"
            >
              ×
            </button>
          )}
        </div>

        <div style={styles.messages} ref={listRef}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: "flex",
                flexDirection: "column",
                marginBottom: "12px",
              }}
            >
              <div
                style={
                  m.sender === "user"
                    ? styles.bubbleUser
                    : styles.bubbleBot
                }
              >
                {m.sender === "bot"
                  ? formatBotMessage(m.text)
                  : m.text}
              </div>
              <div
                style={{
                  ...styles.meta,
                  textAlign:
                    m.sender === "user" ? "right" : "left",
                  marginTop: "4px",
                }}
              >
                {new Date(m.time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          ))}

          {loading && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginBottom: "12px",
              }}
            >
              <div style={styles.loading}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: "#6c5ce7",
                      animation:
                        "bounce 1.4s ease-in-out infinite both",
                    }}
                  ></div>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: "#6c5ce7",
                      animation:
                        "bounce 1.4s ease-in-out 0.2s infinite both",
                    }}
                  ></div>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: "#6c5ce7",
                      animation:
                        "bounce 1.4s ease-in-out 0.4s infinite both",
                    }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form
          style={styles.inputRow as React.CSSProperties}
          onSubmit={onSubmit}
        >
          <input
            aria-label="Type your message"
            placeholder="Nhập câu hỏi của bạn..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmit();
              }
            }}
            style={styles.input}
            disabled={loading}
          />
          <button
            type="submit"
            style={styles.sendBtn}
            disabled={loading}
          >
            {loading ? "Đang..." : "Gửi"}
          </button>
        </form>
      </div>
    </>
  );
};

export default Chat;
