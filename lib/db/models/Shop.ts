import mongoose, { Document, Model } from "mongoose";

export interface IShop extends Document {
  shopName: string;
  shopOwner: mongoose.Types.ObjectId;
  location: {
    type: "Point",
    coordinates: [number, number]
  },
  rating: number,
  phoneNumber: string,
  createdAt: Date,
  updatedAt: Date,
}

const shopSchema = new mongoose.Schema<IShop>({
  shopName: {
    type: String,
    required: [true, "Shop name is required"],
    trim: true,
  },
  shopOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
      default: "Point"
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  phoneNumber: {
    type: String,
    required: true,
  },
}, { timestamps: true })

shopSchema.index({ location: "2dsphere" })

export const Shop: Model<IShop> = mongoose.models.Shop || mongoose.model<IShop>("Shop", shopSchema)