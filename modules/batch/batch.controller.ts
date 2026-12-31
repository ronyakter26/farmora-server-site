
import { Request, Response } from "express";
import { batchService } from "./batch.service.js";

const createBatch = async (req: Request, res: Response) => {
  try {
    const result = await batchService.createBatch(req.body);

    res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create batch",
    });
  }
};

const getAllBatches = async (req: Request, res: Response) => {
  try {
    const result = await batchService.getAllBatches(req.query);

    res.status(200).json({
      success: true,
      message: "Batches retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve batches",
    });
  }
};

const getBatchById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await batchService.getBatchById(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Batch not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Batch retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve batch",
    });
  }
};

const getOperatorBatches = async (req: Request, res: Response) => {
  try {
    const operatorEmail = String(req.query.operatorEmail || "");

    const result = await batchService.getOperatorBatches(operatorEmail);

    res.status(200).json({
      success: true,
      message: "Operator batches retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve operator batches",
    });
  }
};
const getAllBatchesForAdmin = async (req: Request, res: Response) => {
  try {
    const result = await batchService.getAllBatchesForAdmin(req.query);

    res.status(200).json({
      success: true,
      message: "All batches retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve all batches",
    });
  }
};

const updateBatch = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await batchService.updateBatch(id, req.body);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Batch not found or cannot be updated",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Batch updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update batch",
    });
  }
};

export const batchController = {
  createBatch,
  getAllBatches,
  getBatchById,
  getOperatorBatches,
    getAllBatchesForAdmin,

  updateBatch,
};
