import express from "express";
import { batchController } from "./batch.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = express.Router();

// Public routes
router.get("/", batchController.getAllBatches);

// Operator routes
router.get(
  "/operator/my-batches",
  authMiddleware,
  roleMiddleware("operator"),
  batchController.getOperatorBatches
);

// Admin route
router.get(
  "/admin/all",
  authMiddleware,
  roleMiddleware("admin"),
  batchController.getAllBatchesForAdmin
);

// Dynamic route
router.get("/:id", batchController.getBatchById);

// Operator create and update
router.post(
  "/",
  authMiddleware,
  roleMiddleware("operator"),
  batchController.createBatch
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("operator"),
  batchController.updateBatch
);

export default router;