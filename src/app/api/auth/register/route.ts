import connectDb from "@/config/db";
import User from "@/models/user.model";
import bcrypt from 'bcrypt'

import {NextRequest , NextResponse } from  "next/server";

//register api
export async function POST(req:NextRequest,res:NextResponse){
  try{
    await connectDb();
    const {name , email , password} = await req.json();

    const existingUser = await User.findOne({email});
    if(existingUser){
      return NextResponse.json(
        {message : "User already exist with this email"},
        {status :400} 
      )
    }

    if(password.length<6){
        return NextResponse.json(
        {message : "Password must be length of 6 characters"},
        {status :400} 
      )
    }

    //hashing the password 
    const hashedPassword = await bcrypt.hash(password , 10)

    //creating the user
    const user = await User.create({name , email , password : hashedPassword})
    return NextResponse.json(
      {user}, {status : 200}
    )
  }catch(error){
    return NextResponse.json(
      {message: `register user error -> ${error}`},
      {status : 500}
    )
  }
}