import { NextRequest } from "next/server";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { orderSchema } from "@/lib/validations/model";
import { connectDB } from "@/lib/db/mongoose";
import mongoose from "mongoose";
import { Shop } from "@/lib/db/models/Shop";
import { Order } from "@/lib/db/models/Order";
import { ShopProduct } from "@/lib/db/models/ShopProduct";
import { Product } from "@/lib/db/models/Product";

interface Params {
  params: Promise<{ shopId: string }>;
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const { shopId } = await params;

    if (!mongoose.isValidObjectId(shopId)) {
      return errorResponse("Invalid shopId", 400);
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0].message);
    }

    await connectDB();

    const shop = await Shop.findById(shopId);
    if (!shop) {
      return errorResponse("Shop not found", 404);
    }

    const shopProductsInCart = await Promise.all(
      parsed.data.products.map((product) =>
        ShopProduct.findOne({ _id: product.shopProductId, shopId: shop._id }),
      ),
    );

    if (shopProductsInCart.some((product) => !product)) {
      return errorResponse("Some products were not found", 404);
    }

    const invalidVariant = parsed.data.products.map((product, index) => {
      const shopProduct = shopProductsInCart[index]!;

      return !shopProduct.variants.some((variant) => variant._id.toString() === product.variantId);
    });

    if (invalidVariant) {
      return errorResponse("Invalid variant", 404);
    }

    const orderItems = parsed.data.products.map((product, index) => {
      const shopProduct = shopProductsInCart[index]!;

      const variant = shopProduct.variants.find((v) => v._id.toString() === product.variantId);

      const productName = Product.findById(shopProduct.productId);

      const subTotal = product.quantity * variant!.price;

      return {
        shopProductId: shopProduct._id,
        variantId: variant!._id,
        quantity: product.quantity,
        priceAtPurchase: variant!.price,
        subTotal: subTotal,
        productName: productName,
        netQuantity: variant!.netQuantity,
        unit: variant!.unit,
      };
    });

    const totalPrice = orderItems.reduce((acc, item) => acc + item.subTotal, 0);

    const order = await Order.create({
      orderedBy: session.user.id,
      shopId: shopId,
      products: parsed.data.products,
      totalAmount: totalPrice,
    });

    return successResponse(order, 201);
  } catch (error) {
    console.log("Something went wrong", error);
    return errorResponse("Could not place order");
  }
}

export async function GET(request: NextRequest, {params}: Params) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if(!session) {
      return errorResponse("Unauthorized", 401)
    }

    const {shopId} = await params

    if(!mongoose.isValidObjectId(shopId)) {
      return errorResponse("Invalid shopId", 400);
    }

    await connectDB();

    const shop = await Shop.findById(shopId);
    if(!shop) {
      return errorResponse("Shop not found", 404)
    }

    const orders = await Order.find({shopId: shopId});

    return successResponse(orders);
  } catch (error) {
    console.error("Something went wrong", error);
    return errorResponse("Could not get order");
  }
}
