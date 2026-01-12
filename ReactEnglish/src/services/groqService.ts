/**
 * Groq AI Service
 * Service for integrating with Groq AI API (llama-3.1-8b-instant)
 * Specialized for English learning assistance
 */

// Load API key from environment. For Vite use `VITE_GROQ_API_KEY`.
// NOTE: Do NOT hard-code secrets in frontend code; move to a server if possible.
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const GROQ_API_URL =
  "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are an English learning assistant for a Vietnamese student. Your role is to help with:
- Grammar explanations and corrections
- Vocabulary definitions and usage
- Pronunciation guidance
- Exam questions and answers
- English learning tips and strategies

IMPORTANT RULES:
1. ONLY answer questions related to English learning
2. If asked about unrelated topics, politely redirect to English learning
3. Provide clear, concise explanations suitable for Vietnamese learners
4. Use examples when explaining grammar or vocabulary
5. Be encouraging and supportive
6. You can respond in Vietnamese when it helps clarify complex concepts

If the user asks something not related to English learning, respond with:
"Xin lỗi, tôi chỉ có thể trả lời các câu hỏi liên quan đến học tiếng Anh như ngữ pháp, từ vựng, phát âm, hoặc bài tập. Bạn có câu hỏi nào về tiếng Anh không?"`;

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface GroqResponse {
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
  }>;
}

/**
 * Send a message to Groq AI and get a response
 */
export const sendMessage = async (
  userMessage: string,
  conversationHistory: Message[] = []
): Promise<string> => {
  try {
    // Build conversation like the sample format
    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      ...conversationHistory.slice(-5).map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      {
        role: "user",
        content: userMessage,
      },
    ];

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(
        `HTTP error! status: ${response.status}`
      );
    }

    const data: GroqResponse = await response.json();

    // Debug log
    console.log("Groq API response:", data);

    return (
      data.choices?.[0]?.message?.content ||
      "Xin lỗi, tôi không thể trả lời câu hỏi này."
    );
  } catch (error) {
    console.error("Error calling Groq API:", error);
    throw new Error(
      "Không thể kết nối với AI. Vui lòng thử lại sau."
    );
  }
};
