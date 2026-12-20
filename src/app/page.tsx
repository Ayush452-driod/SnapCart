// It is a server component
import React from 'react';
import {auth} from '@/auth'
import {redirect} from 'next/navigation'
import connectDb from '@/config/db'
import User from '@/models/user.model'
import EditRoleMobile from '@/components/EditRoleMoblile';
import Nav from '@/components/Nav';
import UserDashboard from '@/components/UserDashboard';
import AdminDashboard from '@/components/AdminDashboard';
import DeliveryBoy from '@/components/DeliveryBoy';

async function Home(){
  await connectDb()
  const session = await auth()
  const user = await User.findById(session?.user?.id)
  if(!user){
    redirect("/login");
  }
  const inCompleteUserInfo = !user.mobile || !user.role || (!user.mobile && user.role=="user")
  if(inCompleteUserInfo){
      return <EditRoleMobile/>
  }

 const plainUser = JSON.parse(JSON.stringify(user))

  return (
    <>
     <Nav user = {plainUser}/>
     {
      user.role == "user" ? (<UserDashboard/>) : user.role == "admin" ? (<AdminDashboard/>) : <DeliveryBoy/>
     }
    </>
  )
}

export default Home