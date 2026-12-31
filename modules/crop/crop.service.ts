import Crop from "./crop.model.js";

const createCrop = async (payload: Record<string, unknown>) => {
  const result = await Crop.create(payload);
  return result;
};

const getAllCrops = async () => {
  const result = await Crop.find({ isActive: true });
  return result;
};

const getCropById = async (id: string) => {
  const result = await Crop.findById(id);
  return result;
};

const updateCrop = async (
  id: string,
  payload: Record<string, unknown>
) => {
  const result = await Crop.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  return result;
};

const deleteCrop = async (id: string) => {
  const result = await Crop.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
  return result;
};

const getAllCropsForAdmin = async () => {
  const result = await Crop.find().sort({ createdAt: -1 });
  return result;
};


export const cropService = {
  createCrop,
  getAllCrops,
    getAllCropsForAdmin,

  getCropById,
  updateCrop,
  deleteCrop,
};