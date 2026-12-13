import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { errorResponse } from "@/lib/apiResponse";
import mongoose from "mongoose";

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


  }catch(error){

  }
}