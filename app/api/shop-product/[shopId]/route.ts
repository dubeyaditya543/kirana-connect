import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import mongoose from "mongoose";
import { ShopProduct } from "@/lib/db/models/ShopProduct";

interface Params {
  params: Promise<{shopId: string}>
}

export async function GET(request: NextRequest, {params}: Params){
  try{
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if(!session){
      return errorResponse("Unauthorized", 401)
    }

    const {shopId} = await params

    if(!mongoose.isValidObjectId(shopId)){
      return errorResponse("Invalid shop id", 422)
    }

    const shopProducts = await ShopProduct.find({shopId: shopId})

    return successResponse(shopProducts)
  }catch(error){
    console.error("Could not get shop products", error)
    return errorResponse("Something went wrong while fetching shop products")
  }
}