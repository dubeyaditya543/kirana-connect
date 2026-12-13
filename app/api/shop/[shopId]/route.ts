import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { Shop } from "@/lib/db/models/Shop";
import { connectDB } from "@/lib/db/mongoose";
import { isValidObjectId } from "mongoose";
import { NextRequest } from "next/server";

interface Params {
  params: Promise<{shopId: string}>
}

export async function GET(request: NextRequest, {params}: Params) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if (!session) {
      return errorResponse("Unauthorized", 401)
    }

    const { shopId } = await params

    if (!isValidObjectId(shopId)) {
      return errorResponse("Invalid shop id provided", 400)
    }

    await connectDB()

    const shop = await Shop.findById(shopId)
    if (!shop) {
      return errorResponse("Shop not found", 404)
    }

    return successResponse(shop)
  } catch (error) {
    console.error("Could not get the shop", error)
    return errorResponse("Something went wrong while fetching the shop")
  }
}