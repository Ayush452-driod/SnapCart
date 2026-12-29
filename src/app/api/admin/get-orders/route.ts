import connectDb from '@/config/db'
import Order from '@/models/order.model'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    await connectDb()
    const orders = await Order.find({}).populate("user")
    if (!orders) {
      return NextResponse.json(
        { message: "Orders not found! Please add some!" },
        {status : 400}
      )
    } else {
      return NextResponse.json(
        orders,
        { status: 200 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { message: `Get orders error : ${error}` },
      {status : 500}
    )
    }
}