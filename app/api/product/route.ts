import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { Product } from "@/lib/db/models/Product";
import { connectDB } from "@/lib/db/mongoose";
import { productSchema } from "@/lib/validations/model";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if (!session) {
      return errorResponse("Unauthorized", 401)
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body)

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0].message)
    }

    await connectDB()

    const product = await Product.create({
      productName: parsed.data.productName,
      brand: parsed.data.brand || "",
      category: parsed.data.category
    })

    return successResponse(product, 201)
  } catch (error) {
    console.error("There was a problem while creating product", error)
    return errorResponse("Something went wrong while creating product")
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if (!session) {
      return errorResponse("Unauthorized", 401)
    }

    await connectDB()

    const products = await Product.find()

    return successResponse(products)
  } catch (error) {
    console.error("Could not fetch products", error)
    return errorResponse("Something went wrong while fetching products")
  }
}