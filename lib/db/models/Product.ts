import mongoose, { Document, Model } from "mongoose";

export interface IProduct extends Document {
  productName: string,
  brand: string,
  category: string,
  createdAt: Date,
  updatedAt: Date,
}

const productSchema = new mongoose.Schema<IProduct>({
  productName: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  brand: {
    type: String,
    lowercase: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
}, { timestamps: true })

productSchema.index({productName: 1, brand: 1}, {unique: true})

export const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>("Product", productSchema)