import { Request, Response } from "express";
import { cropService } from "./crop.service.js";

const createCrop = async (req: Request, res: Response) => {
  try {
    const result = await cropService.createCrop(req.body);

    res.status(201).json({
      success: true,
      message: "Crop created successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create crop",
    });
  }
};

const getAllCrops = async (req: Request, res: Response) => {
  try {
    const result = await cropService.getAllCrops();

    res.status(200).json({
      success: true,
      message: "Crops retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve crops",
    });
  }
};
const getAllCropsForAdmin = async (req: Request, res: Response) => {
  try {
    const result = await cropService.getAllCropsForAdmin();

    res.status(200).json({
      success: true,
      message: "All crops retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve crops",
    });
  }
};

const getCropById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await cropService.getCropById(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Crop not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Crop retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve crop",
    });
  }
};

const updateCrop = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await cropService.updateCrop(id, req.body);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Crop not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Crop updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update crop",
    });
  }
};

const deleteCrop = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await cropService.deleteCrop(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Crop not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Crop deactivated successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate crop",
    });
  }
};

export const cropController = {
  createCrop,
  getAllCrops,
    getAllCropsForAdmin,

  getCropById,
  updateCrop,
  deleteCrop,
};