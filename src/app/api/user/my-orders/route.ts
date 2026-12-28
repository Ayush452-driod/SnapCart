import { auth } from "@/auth"
import connectDb from "@/config/db"
import Order from '@/models/order.model'
import {NextResponse} from 'next/server'

export async function GET() {
  try {
    await connectDb()
    const session = await auth()
    const orders = await Order.find({ user: session?.user?.id }).populate("user")
    if (!orders) {
      return NextResponse.json(
        { message: "Orders not found!" },
        {status : 400}
      )
    } else {
      return NextResponse.json(
        orders,
        {status : 200}
      )
    }
  } catch (error) {
    return NextResponse.json(
      { message: `Get all my-orders api error ${error}` },
      {status : 500}
    )
  }
}