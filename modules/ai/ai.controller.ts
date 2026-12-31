
import { Request, Response } from "express";
import { aiService } from "./ai.service.js";

const askAI = async (req: Request, res: Response) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string") {
      res.status(400).json({
        success: false,
        message: "Please provide a valid question",
      });
      return;
    }

    const result = await aiService.askAI(question);

    res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Gemini AI Error:", error);
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "AI service failed",
    });
  }
};

export const aiController = {
  askAI,
};
