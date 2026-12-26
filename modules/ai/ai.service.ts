
const askAI = async (question: string) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are Farmora AI, an agricultural assistant.
Answer farmers' questions about crops, farming, soil, fertilizer,
irrigation, pests, diseases, and harvesting.
Give helpful and easy-to-understand answers.

Question: ${question}`,
              },
            ],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new Error("AI service request failed");
  }

  const data = await response.json();

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Sorry, I could not generate an answer."
  );
};

export const aiService = {
  askAI,
};
