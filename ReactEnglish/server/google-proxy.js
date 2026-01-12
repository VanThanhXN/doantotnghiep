import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4001;

app.post("/api/google/generate", async (req, res) => {
  const prompt = req.body?.prompt;
  if (!prompt)
    return res
      .status(400)
      .json({ error: "Missing prompt" });

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey)
    return res
      .status(500)
      .json({
        error: "Missing GOOGLE_API_KEY in server env",
      });

  try {
    // Using Generative Language REST endpoint with API key as query param.
    // Adjust model name if you want a different model available in your Google project.
    const endpoint = `https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generateText?key=${apiKey}`;

    const body = {
      prompt: { text: String(prompt) },
      temperature: 0.6,
      maxOutputTokens: 256,
    };

    const r = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await r.json().catch(() => null);
    if (!r.ok) {
      return res
        .status(r.status)
        .json({ error: data || "Google API error" });
    }

    // Try to extract generated text from known response shapes
    const text =
      data?.candidates?.[0]?.output ||
      data?.output?.[0]?.content ||
      JSON.stringify(data);
    res.json({ text, raw: data });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(
    `Google proxy running at http://localhost:${PORT}`
  );
});
