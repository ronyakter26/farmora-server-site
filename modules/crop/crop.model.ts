
import mongoose, { Schema, Document } from "mongoose";

export interface ICrop extends Document {
  name: string;
  description: string;
  image: string;
  category: string;
  season: string;
  isActive: boolean;
}

const cropSchema = new Schema<ICrop>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    season: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Crop = mongoose.model<ICrop>("Crop", cropSchema);

export default Crop;
