
import express from "express";
import { aiController } from "./ai.controller.js";

const router = express.Router();

router.post("/ask", aiController.askAI);

export default router;
