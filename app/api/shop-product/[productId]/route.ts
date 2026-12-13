import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Shop } from "@/lib/db/models/Shop";
import { shopProductSchema } from "@/lib/validations/model";
import { ShopProduct } from "@/lib/db/models/ShopProduct";
import { Product } from "@/lib/db/models/Product";

interface Params {
  params: Promise<{productId: string}>
}

export async function POST(request: NextRequest, {params}: Params){
  try{
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if(!session){
      return errorResponse("Unauthorized", 401)
    }

    const {productId} = await params

    if(!mongoose.isValidObjectId(productId)){
      return errorResponse("Invalid product id", 400)
    }

    const body = await request.json()
    const parsed = shopProductSchema.safeParse(body)

    if(!parsed.success){
      return errorResponse(parsed.error.issues[0].message, 422)
    }

    await connectDB();

    const product = await Product.findById(productId)
    if(!product){
      return errorResponse("No product found", 404)
    }

    const shop = await Shop.findOne({shopOwner: session.user.id})
    if(!shop){
      return errorResponse("Shop not found", 404)
    }

    const shopProduct = await ShopProduct.create({
      shopId: shop._id,
      productId,
      variants: [parsed.data.variant]
    })

    return successResponse(shopProduct, 201);
  }catch(error){
    console.error("Could not create shop product", error)
    return errorResponse("Something went wrong while creating shop product")
  }
}

export async function GET(request: NextRequest, {params}: Params){
  try{
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if(!session){
      return errorResponse("Unauthorized", 401)
    }

    const {productId} = await params

    if(!mongoose.isValidObjectId(productId)){
      return errorResponse("Product not found", 404)
    }

  }catch(error){
    console.error("Could not get the products variant", error)
    return errorResponse("Something went wrong")
  }
}