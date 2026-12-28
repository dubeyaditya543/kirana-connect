import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { Product } from "@/lib/db/models/Product";
import { connectDB } from "@/lib/db/mongoose";
import { isValidObjectId } from "mongoose";
import { NextRequest } from "next/server";

interface Params {
  params: Promise<{productId: string}>
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if (!session) {
      return errorResponse("Unauthorized", 401)
    }

    const { productId } = await params

    if (!isValidObjectId(productId)) {
      return errorResponse("In  valid product id", 400)
    }

    await connectDB()

    const product = await Product.findById(productId)
    if (!product) {
      return errorResponse("No product found", 404)
    }

    return successResponse(product)
  } catch (error) {
    console.error("Problem while fetching product", error)
    return errorResponse("Something went wrong while fetching product information")
  }
}
