import express from "express";
import { cropController } from "./crop.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = express.Router();

// Public routes
router.get("/", cropController.getAllCrops);
router.get(
  "/admin/all",
  authMiddleware,
  roleMiddleware("admin"),
  cropController.getAllCropsForAdmin
);
router.get("/:id", cropController.getCropById);

// Admin only routes
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  cropController.createCrop
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  cropController.updateCrop
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  cropController.deleteCrop
);

export default router;