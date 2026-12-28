import { NextRequest, NextResponse } from "next/server";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Order } from "@/lib/db/models/Order";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function GET(request: NextRequest, { params }: Params):Promise<NextResponse>{
  try{
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if(!session){
      return errorResponse("Unauthorized", 401)
    }

    const {orderId} = await params;

    if(!mongoose.isValidObjectId(orderId)){
      return errorResponse("Invalid order id", 400)
    }

    await connectDB();

    const orders = await Order.findById(orderId);

    if(!orders){
      return errorResponse("No orders found", 404)
    }

    return successResponse(orders);
  }catch(error){
    console.log("Something went wrong", error);
    return errorResponse("Could not get orders");
  }
}