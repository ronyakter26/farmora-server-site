
import mongoose from "mongoose";
import "dotenv/config";
import connectDB from "./config/db.js";
import Crop from "./modules/crop/crop.model.js";
import Batch from "./modules/batch/batch.model.js";

const crops = [
  {
    name: "Mango",
    description: "Fresh and naturally sweet mangoes from local farmers.",
    category: "Fruit",
    season: "Summer",
    image:  "/images/mango.jpg"
  },
  {
    name: "Banana",
    description: "Fresh ripe bananas collected from local farms.",
    category: "Fruit",
    season: "All Season",
    image: "/images/banana.jpg"
  },
  {
    name: "Tomato",
    description: "Fresh farm-grown tomatoes full of natural flavor.",
    category: "Vegetable",
    season: "Winter",
    image:  "/images/tomato.jpg"
  },
  {
    name: "Potato",
    description: "Quality fresh potatoes directly from farmers.",
    category: "Vegetable",
    season: "Winter",
    image: "/images/potato.jpg"
  },
  {
    name: "Rice",
    description: "Locally harvested quality rice and grains.",
    category: "Rice & Grain",
    season: "Winter",
    image: "/images/rice.jpg"
  },
  {
    name: "Tilapia Fish",
    description: "Fresh farm-raised tilapia fish.",
    category: "Fish",
    season: "All Season",
    image:  "/images/tilapia.jpg"
  },
  {
    name: "Natural Honey",
    description: "Pure natural honey collected with care.",
    category: "Honey & Dairy",
    season: "All Season",
    image: "/images/honey.jpg"
  },
  {
    name: "Turmeric",
    description: "Fresh quality turmeric from local agricultural farms.",
    category: "Spice",
    season: "Winter",
    image:  "/images/turmeric.jpg"
  },
];

const batchData = [
  {
    cropName: "Mango",
    title: "Fresh Premium Mango Batch",
    description: "Naturally sweet and fresh mangoes directly from our farm.",
    district: "Chattogram",
    harvestDate: "2027-05-15",
    totalKg: 500,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 80,
  },
  {
    cropName: "Mango",
    title: "Organic Sweet Mangoes",
    description: "Quality mangoes freshly harvested from local farmers.",
    district: "Rajshahi",
    harvestDate: "2027-05-20",
    totalKg: 350,
    pricePerKg: 140,
    minOrderKg: 5,
    deliveryCharge: 100,
  },
  {
    cropName: "Banana",
    title: "Fresh Green Valley Bananas",
    description: "Fresh and naturally ripened bananas.",
    district: "Chattogram",
    harvestDate: "2027-01-10",
    totalKg: 400,
    pricePerKg: 60,
    minOrderKg: 5,
    deliveryCharge: 70,
  },
  {
    cropName: "Tomato",
    title: "Fresh Red Tomatoes",
    description: "Farm-fresh red tomatoes for everyday cooking.",
    district: "Cumilla",
    harvestDate: "2027-01-12",
    totalKg: 300,
    pricePerKg: 45,
    minOrderKg: 5,
    deliveryCharge: 60,
  },
  {
    cropName: "Tomato",
    title: "Premium Fresh Tomatoes",
    description: "Freshly collected quality tomatoes.",
    district: "Dhaka",
    harvestDate: "2027-01-15",
    totalKg: 250,
    pricePerKg: 50,
    minOrderKg: 5,
    deliveryCharge: 80,
  },
  {
    cropName: "Potato",
    title: "Farm Fresh Potatoes",
    description: "Quality potatoes harvested from local farms.",
    district: "Rangpur",
    harvestDate: "2027-01-18",
    totalKg: 600,
    pricePerKg: 35,
    minOrderKg: 10,
    deliveryCharge: 100,
  },
  {
    cropName: "Rice",
    title: "Premium Fresh Harvest Rice",
    description: "Quality locally harvested rice.",
    district: "Dinajpur",
    harvestDate: "2027-01-20",
    totalKg: 1000,
    pricePerKg: 65,
    minOrderKg: 10,
    deliveryCharge: 120,
  },
  {
    cropName: "Tilapia Fish",
    title: "Fresh Farm Tilapia Fish",
    description: "Fresh tilapia fish collected from a local fish farm.",
    district: "Chattogram",
    harvestDate: "2027-01-22",
    totalKg: 200,
    pricePerKg: 180,
    minOrderKg: 2,
    deliveryCharge: 100,
  },
  {
    cropName: "Natural Honey",
    title: "Pure Natural Honey Batch",
    description: "Pure natural honey collected with care.",
    district: "Sylhet",
    harvestDate: "2027-01-25",
    totalKg: 100,
    pricePerKg: 450,
    minOrderKg: 2,
    deliveryCharge: 80,
  },
  {
    cropName: "Turmeric",
    title: "Fresh Farm Turmeric",
    description: "Quality fresh turmeric from local farmers.",
    district: "Chattogram",
    harvestDate: "2027-01-28",
    totalKg: 300,
    pricePerKg: 90,
    minOrderKg: 5,
    deliveryCharge: 70,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log("Starting Farmora seed...");

    const cropMap = new Map();

    for (const cropData of crops) {
      const crop = await Crop.findOneAndUpdate(
        { name: cropData.name },
        {
          $set: {
            ...cropData,
            isActive: true,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

      cropMap.set(crop.name, crop);
    }

    
for (const item of batchData) {
  const crop = cropMap.get(item.cropName);

  if (!crop) {
    throw new Error(`Crop not found: ${item.cropName}`);
  }

  await Batch.findOneAndUpdate(
    { title: item.title },
    {
        $set: {
  image: crop.image,
},
      $setOnInsert: {
        cropId: crop._id,
        cropName: crop.name,
        category: crop.category,
        title: item.title,
        description: item.description,
        district: item.district,
        harvestDate: new Date(item.harvestDate),
        totalKg: item.totalKg,
        availableKg: item.totalKg,
        pricePerKg: item.pricePerKg,
        minOrderKg: item.minOrderKg,
        deliveryCharge: item.deliveryCharge,
        status: "open",
        operatorName: "Farmora Demo Farmer",
        operatorEmail: "demo.operator@farmora.test",
        farmName: "Farmora Demo Farm",
      },
    },
    {
      upsert: true,
      runValidators: true,
    }
  );
}

    console.log(`Crops processed: ${crops.length}`);
    console.log(`Batches processed: ${batchData.length}`);
  } catch (error) {
    console.error("Farmora seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
