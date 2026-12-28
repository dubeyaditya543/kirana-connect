import z from "zod";
import { Unit } from "../db/models/ShopProduct";
import mongoose from "mongoose";

export const locationSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
})

export const orderItemSchema = z.object({
  shopProductId: z.string().refine(mongoose.isValidObjectId),
  variantId: z.string().refine(mongoose.isValidObjectId),
  quantity: z.number().int().min(1)
})

const variantSchema =z.object({
  netQuantity: z.number().min(1, "Net quantity is required"),
  unit: z.enum(Unit),
  price: z.number().min(1, "Price is required"),
  stock: z.number().min(0).default(0)
})

export const shopSchema = z.object({
  shopName: z.string().min(1, "Shop name is required"),
  location: locationSchema,
  phoneNumber: z.string().min(10).max(15)
})

export const productSchema = z.object({
  productName: z.string().min(1, "Product name is required"),
  brand: z.optional(z.string().min(1, "Brand is required")),
  category: z.string().min(1, "Category is required")
})

export const shopProductSchema = z.object({
  variant: variantSchema
})

export const orderSchema = z.object({
  products: z.array(orderItemSchema).min(1)
})