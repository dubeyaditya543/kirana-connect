import z from "zod";
import { Unit } from "../db/models/ShopProduct";

export const locationSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
})

const variantSchema = z.array(z.object({
  netQuantity: z.number().min(1, "Net quantity is required"),
  unit: Unit,
  price: z.number().min(1, "Price is required"),
  stock: z.number().min(0).default(0)
}))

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
  variants: variantSchema
})
