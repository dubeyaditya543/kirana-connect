import mongoose, { Document, Model } from "mongoose";
import { Unit } from "./ShopProduct";

export interface IOrderItem {
  shopProductId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  quantity: number;
  priceAtPurchase: number;
  subTotal: number;
  productName: string;
  netQuantity: number;
  unit: Unit;
}

export enum OrderStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  PLACED = "PLACED",
  ACCEPTED = "ACCEPTED",
  PREPARING = "PREPARING",
  READY_FOR_PICKUP = "READY_FOR_PICKUP",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  REJECTED = "REJECTED",
}

export interface IOrder extends Document {
  orderedBy: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  products: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new mongoose.Schema<IOrder>({
  orderedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true,
  },
  products: {
    type: [{
      shopProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ShopProduct",
        required: true
      },
      variantId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
        validate: {
          validator: Number.isInteger,
          message: "Quantity must be an integer",
        }
      },
      priceAtPurchase: {
        type: Number,
        required: true,
        min: 0
      },
      subTotal: {
        type: Number,
        required: true,
        min: 0
      },
      productName: {
        type: String,
        required: true,
        trim: true,
      },
      netQuantity: {
        type: Number,
        required: true,
        default: 1,
        min: 1
      },
      unit: {
        type: String,
        enum: Object.values(Unit),
        required: true
      }
    }],
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: Object.values(OrderStatus),
    default: OrderStatus.PENDING_PAYMENT,
    required: true
  }
}, {timestamps: true});

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>("Order", orderSchema)