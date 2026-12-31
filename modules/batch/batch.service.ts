
import Batch from "./batch.model.js";

interface BatchQuery {
  search?: string;
  district?: string;
  category?: string;
  sort?: string;
  page?: string;
  limit?: string;
  status?: string;
}

const createBatch = async (payload: Record<string, unknown>) => {
  const totalKg = Number(payload.totalKg);

  const result = await Batch.create({
    ...payload,
    totalKg,
    availableKg: totalKg,
    status: "open",
  });

  return result;
};

const getAllBatches = async (query: BatchQuery) => {
  const {
    search,
    district,
    category,
    sort,
    page = "1",
    limit = "9",
    status = "open",
  } = query;

  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = Math.min(50, Math.max(1, Number(limit) || 9));
  const skip = (currentPage - 1) * perPage;

  const filter: Record<string, unknown> = {};

  if (status) {
    filter.status = status;
  }

  if (district) {
    filter.district = district;
  }

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { cropName: { $regex: search, $options: "i" } },
      { district: { $regex: search, $options: "i" } },
      { farmName: { $regex: search, $options: "i" } },
    ];
  }

  let sortOption: Record<string, 1 | -1> = {
    createdAt: -1,
  };

  if (sort === "price-low") {
    sortOption = { pricePerKg: 1 };
  } else if (sort === "price-high") {
    sortOption = { pricePerKg: -1 };
  } else if (sort === "harvest-date") {
    sortOption = { harvestDate: 1 };
  }

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(perPage),
    Batch.countDocuments(filter),
  ]);

  return {
    batches,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

const getBatchById = async (id: string) => {
  const result = await Batch.findById(id);
  return result;
};

const getOperatorBatches = async (operatorEmail: string) => {
  const result = await Batch.find({ operatorEmail }).sort({
    createdAt: -1,
  });

  return result;
};
const getAllBatchesForAdmin = async (query: BatchQuery) => {
  const { search, district, category, status, sort } = query;

  const filter: Record<string, unknown> = {};

  if (status && status !== "all") {
    filter.status = status;
  }

  if (district) {
    filter.district = district;
  }

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { cropName: { $regex: search, $options: "i" } },
      { district: { $regex: search, $options: "i" } },
      { farmName: { $regex: search, $options: "i" } },
      { operatorName: { $regex: search, $options: "i" } },
    ];
  }

  let sortOption: Record<string, 1 | -1> = {
    createdAt: -1,
  };

  if (sort === "price-low") {
    sortOption = { pricePerKg: 1 };
  } else if (sort === "price-high") {
    sortOption = { pricePerKg: -1 };
  } else if (sort === "harvest-date") {
    sortOption = { harvestDate: 1 };
  }

  const result = await Batch.find(filter).sort(sortOption);

  return result;
};

const updateBatch = async (
  id: string,
  payload: Record<string, unknown>
) => {
  const batch = await Batch.findById(id);

  if (!batch || batch.status !== "open") {
    return null;
  }

  const soldKg = batch.totalKg - batch.availableKg;

  const newTotalKg =
    payload.totalKg !== undefined
      ? Number(payload.totalKg)
      : batch.totalKg;

  if (
    !Number.isFinite(newTotalKg) ||
    newTotalKg < soldKg ||
    newTotalKg < 1
  ) {
    throw new Error("Total kg cannot be less than already sold kg");
  }

  const updateData = {
    ...payload,
    availableKg: newTotalKg - soldKg,
  };

  const result = await Batch.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  return result;
};

export const batchService = {
  createBatch,
  getAllBatches,
  getAllBatchesForAdmin,
  getBatchById,
  getOperatorBatches,
  updateBatch,
};