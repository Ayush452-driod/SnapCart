import connectDb from "@/config/db"
import User from "@/models/user.model"
import Order from "@/models/order.model"
import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  try {
    await connectDb()

    const {
      userId,
      items,
      paymentMethod,
      totalAmount,
      address
    } = await req.json()

    if (!userId || !paymentMethod || !address || !items ||!totalAmount) {
      return NextResponse.json(
        { message: "Please provide all required details!" },
        { status: 400 }
      )
    }

    const user = await User.findById(userId)

    if (!user) {
      return NextResponse.json(
        { message: "User not found!" },
        { status: 404 }
      )
    }

    const amountInPaise = totalAmount * 100

    const newOrder = await Order.create({
      user: userId,
      items,
      paymentMethod,
      totalAmount,
      address
    })

    const baseUrl = process.env.NEXT_BASE_URL || "http://localhost:3000"
    console.log("Backend base->url :",baseUrl)
    if (!baseUrl) {
      throw new Error("NEXT_BASE_URL is missing")
    }
    
    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],

      mode: "payment",

      success_url:
        `${baseUrl}/user/order-success`,

      cancel_url:
        `${baseUrl}/user/order-cancel`,

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "SnapCart Order Payment"
            },
            unit_amount: amountInPaise
          },
          quantity: 1
        }
      ],

      metadata: {
        orderId: newOrder._id.toString()
      }
    })

    return NextResponse.json(
      { url: session.url },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { message: `Payemnt Failed ${error}`},
      {status : 500}
    )
  }
}