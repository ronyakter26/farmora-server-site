
import Batch from "../batch/batch.model.js";

const askAI = async (question: string) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in server .env");
  }

  // Get real available batches from MongoDB
  const batches = await Batch.find({
    status: "open",
    availableKg: { $gt: 0 },
  })
    .select(
      "title cropName category description district harvestDate availableKg pricePerKg minOrderKg deliveryCharge operatorName farmName"
    )
    .sort({ harvestDate: 1 })
    .limit(20)
    .lean();

  const batchInformation =
    batches.length > 0
      ? JSON.stringify(
          batches.map((batch) => ({
            title: batch.title,
            cropName: batch.cropName,
            category: batch.category,
            description: batch.description,
            district: batch.district,
            harvestDate: batch.harvestDate,
            availableKg: batch.availableKg,
            pricePerKg: batch.pricePerKg,
            minOrderKg: batch.minOrderKg,
            deliveryCharge: batch.deliveryCharge,
            operatorName: batch.operatorName,
            farmName: batch.farmName,
          })),
          null,
          2
        )
      : "No available batches currently.";

  const prompt = `
You are Farmora AI, a friendly agricultural and marketplace assistant.

Your responsibilities:
1. Answer questions about farming, crops, soil, fertilizers, irrigation, pests, diseases and harvesting.
2. Help buyers find suitable agricultural products.
3. Use the actual Farmora available batch information provided below.
4. Recommend only batches that exist in the provided data.
5. Never invent product names, prices, quantities, districts or farm information.
6. If no suitable batch exists, clearly tell the user.
7. If the requested quantity exceeds available stock, explain the actual available quantity.
8. Mention price per kg, available quantity, district and farm name when recommending a batch.
9. Keep answers friendly, simple and easy to understand.
10. If a question is unrelated to agriculture or Farmora, politely explain your purpose.

Available Farmora Batches from MongoDB:
${batchInformation}

User Question:
${question}
`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API Error Details:", data);

    throw new Error(
      data.error?.message || "Gemini API request failed"
    );
  }

  const answer =
    data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!answer) {
    throw new Error("Gemini returned an empty response.");
  }

  return answer;
};

export const aiService = {
  askAI,
};
