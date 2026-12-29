import mongoose, { Document, Model } from "mongoose";

export enum Unit {
  Gram = "GRAM",
  Kilogram = "KILOGRAM",
  Milligram = "MILLIGRAM",
  Litre = "LITRE",
}

export interface IShopProduct extends Document {
  shopId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  variants: Array<{
    _id: mongoose.Types.ObjectId;
    netQuantity: number;
    unit: Unit;
    price: number;
    stock: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const shopProductSchema = new mongoose.Schema<IShopProduct>({
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  variants: {
    type: [{
      netQuantity: {
        type: Number,
        required: true,
        min: 1
      },
      unit: {
        type: String,
        enum: Unit,
        required: true,
      },
      price: {
        type: Number,
        required: true,
        min: 1,
      },
      stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
      }
    }],
    validate: {
      validator: (variants: IShopProduct["variants"]) => {
        const keys = variants.map((v) => `${v.netQuantity} - ${v.unit}`)
        return keys.length === new Set(keys).size
      },
      message: "Duplicate entries not allowed"
    }
  }
}, { timestamps: true })

shopProductSchema.index({shopId: 1, productId: 1}, {unique: true})

export const ShopProduct: Model<IShopProduct> = mongoose.models.ShopProduct || mongoose.model<IShopProduct>("ShopProduct", shopProductSchema)
