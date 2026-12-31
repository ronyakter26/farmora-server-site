import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env file");
  }

await mongoose.connect(MONGODB_URI, {
  dbName: "farmora",
});
  console.log("Connected Host:", mongoose.connection.host);
console.log("Connected Database:", mongoose.connection.name);
  console.log("MongoDB connected successfully!");
};

export default connectDB;