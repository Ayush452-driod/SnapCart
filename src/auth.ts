// here we are using nextAuth for authentication of the user

import NextAuth from 'next-auth';
import Credentials from "next-auth/providers/credentials"
import connectDb from './config/db';
import User from './models/user.model';
import bcrypt from 'bcrypt';
import Google from 'next-auth/providers/google'

export const {handlers , signIn , signOut , auth} = NextAuth({
  providers: [
    // Sign in the user using email and password
    Credentials({
      credentials :{
        email : {label : "email"   , type : "email"},
        password :{label : "Password" , type : "password"},
      },
      async authorize(credentials , request){  // authorize is the function which has the logic of the above email and password
         // here we are creating a sign in function with email and password
          await connectDb();
          const email = credentials.email;
          const password = credentials.password as string;
          const user = await User.findOne({email});
          if(!user){
            throw new Error("User does not exist ");
          }
          const isMatchPassword = await bcrypt.compare(password , user.password);
          if(!isMatchPassword){
            throw new Error("Incorrect Password");
          }

          return {
            id : user._id.toString(),
            email : user.email,
            name : user.name,
            role : user.role,
          }
       }
    }),

    // Sign In through Google
    Google({
      clientId : process.env.GOOGLE_CLIENT_ID,
      clientSecret : process.env.GOOGLE_CLIENT_SECRET
    })

  ],

  //inside the callbacks there are some functions which are called when we sign in the user
  callbacks :{
    // token ke andar user ka data dalta hai jo ki generate automatically hota hai jab user signin kare nextjs me using nextAuth

     // storing the user info of signin using google into database
      async signIn({user,account}){
          if(account?.provider == "google"){
            await connectDb();
            let dbUser = await User.findOne({email : user.email});
            if(!dbUser){
              dbUser = await User.create({
                name : user.name,
                email : user.email,
                image : user.image
              })
            }
            user.id = dbUser._id.toString();
            user.role = dbUser.role;
          }
          return true;
      },
    // using jwt callback
    jwt({token , user,trigger,session}){
    if(user){
      token.id =user.id,
      token.name = user.name,
      token.email = user.email,
      token.role = user.role
      }
     if(trigger == "update"){
      token.role = session.role
     }
     return token;
    },
      // here session callback is used to transfer data from token to session
      session({session,token}){
          if(session.user){
            session.user.id = token.id as  string,
            session.user.name = token.name as string,
            session.user.email = token.email as string,
            session.user.role = token.role as string
          }
          return session;
      }
  },

   // here defining the pages on which abvoe function exectues
  pages:{
    signIn : "/login",
    error : "/login"
  },
  // here defining the session using jwt token and its expiry in milliseconds
  session:{
    strategy : "jwt",
    maxAge : 10*24*60*60
  },
  // here providing a auth secret to generate a token
  secret : process.env.AUTH_SECRET
})