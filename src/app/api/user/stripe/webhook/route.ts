//Here we are creating a webhook which stripe will automatically call when a payemnt is made ; it is for verification purpose

import Stripe from 'stripe'
import { NextRequest,NextResponse } from 'next/server'
import connectDb from "@/config/db"
import Order from "@/models/order.model"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature")
  const rawBody = await req.text()
  let event
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,signature! , process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
     console.log("Signature verification failed!",error)
  } 

  if (event?.type === 'checkout.session.completed') {
    const session = event.data.object
    await connectDb()
    await Order.findByIdAndUpdate(session?.metadata?.orderId, {
      isPaid : true
    })
  }

  return NextResponse.json(
    { recieved: true },
    {status:200}
  )
}