import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { Shop } from "@/lib/db/models/Shop";
import { connectDB } from "@/lib/db/mongoose";
import { shopSchema } from "@/lib/validations/model";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const userId = session.user.id;
    const isSeller = session.user.role === "seller";

    if (!isSeller) {
      return errorResponse("You must be a seller to create a shop", 403);
    }

    const body = await request.json();
    const parsed = shopSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0].message, 422);
    }

    await connectDB();

    const shop = await Shop.create({
      shopName: parsed.data.shopName,
      shopOwner: userId,
      location: parsed.data.location,
      phoneNumber: parsed.data.phoneNumber,
    });

    return successResponse(shop, 201);
  } catch (err) {
    console.error("Error while creating shop", err);
    return errorResponse("Something went wrong");
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const latitude = session.user.location.coordinates[0]
    const longitude = session.user.location.coordinates[1]

    await connectDB();

    const closestPlaces = await Shop.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [latitude, longitude],
          },
          $maxDistance: 1000,
        },
      },
    });

    return successResponse(closestPlaces, 200);
  } catch (error) {
    console.error("Could not get shops", error);
    return errorResponse("Something went wrong");
  }
}
