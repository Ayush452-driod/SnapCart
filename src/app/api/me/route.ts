import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import User from '@/models/user.model';
import connectDb from '@/config/db';


export async function GET() {
  try {
    const session = await auth();

    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { message: "User is not authenticated" },
        { status: 401 }
      );
    }

    await connectDb();

    const user = await User.findOne({ email }).select("-password");

    if (!user) {
      return NextResponse.json(
        { message: "User not found in database" },
        { status: 404 }
      );
    }

    return NextResponse.json(user, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { message: `Get me API error: ${error}` },
      { status: 500 }
    );
  }
}