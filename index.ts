
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import cropRoutes from "./modules/crop/crop.route.js";




const PORT = Number(process.env.PORT) || 5000;
const app = express();

app.use(express.json());
app.use("/api/crops", cropRoutes);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Farmora Server!",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server connection failed:", error);
    process.exit(1);
  }
};

startServer();
