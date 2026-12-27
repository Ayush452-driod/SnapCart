'use client';

import React,{useState,useEffect} from 'react'
import {motion} from 'motion/react'
import {ArrowLeft,MapPin,User,Phone,Home,BuildingComplex ,Landmark,MapPinHouse,LocateFixed,Loader2,CreditCard,CreditCardIcon,Truck} from 'lucide-react'
import {useRouter} from 'next/navigation'
import { useSelector } from 'react-redux'
import {RootState} from '@/redux/store'
import {MapContainer,TileLayer,Marker,useMap} from 'react-leaflet'
import L, { LatLngExpression } from 'leaflet'
import "leaflet/dist/leaflet.css"
import axios from 'axios'
import {OpenStreetMapProvider} from 'leaflet-geosearch'


const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/684/684908.png",
  iconSize: [40, 40],
  iconAnchor : [20,40]
})


function Checkout() {

  const navigate = useRouter()
  const { userData } = useSelector((state: RootState) => state.user)
  const [address, setAddress] = useState({
    fullName: "",
    mobile: "",
    city: "",
    state: "",
    pincode: "",
    fullAddress : "" 
  })

  const {subTotal , deliveryFee,finalTotal,cartData} = useSelector((state:RootState)=>state.cart)
  
  const [position, setPosition] = useState<[number, number] | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchLoading, setSearchLoading] = useState(false)
  const [paymentMethod , setPaymentMethod] = useState<"cod" | "online"|null>(null)

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords
        // console.log(pos)
        setPosition([latitude, longitude])
      }, (err) => { console.log(`Location Error : ${err}`) },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout : 10000
        })
    }
  },[])

  useEffect(() => {
    if (userData) {
      setAddress((prev) => ({ ...prev, fullName: userData?.name || "" }))
      setAddress((prev)=>({...prev,mobile:userData?.mobile || ""}))
      }
  },[userData])


  const DraggableMarker: React.FC = () => {
    const map = useMap()
    useEffect(() => {
        map.setView(position as LatLngExpression,15,{animate:true})
    },[map])
    return (
      <Marker icon={markerIcon} position={position as LatLngExpression} draggable={true}
        eventHandlers={{
          dragend: (e:L.LeafletEvent) => {
            const marker = e.target as L.Marker
            const { lat, lng } = marker.getLatLng()
            setPosition([lat,lng])
          }
      }}
      />
    )
  }

  const handleSearchQuery = async () => {
    setSearchLoading(true)
    const provider = new OpenStreetMapProvider()
    const results = await provider.search({ query: searchQuery })
    if (results) {
      setSearchLoading(false)
      setPosition([results[0].y,results[0].x])
    }
  }

  useEffect(() => {
    const fetchAddress = async () => {
      if (!position) return;
      try {
        const result = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${position[0]}&lon=${position[1]}&format=json`)
        //console.log(result.data)
        setAddress(prev => ({...prev,
          city: result.data.address.city,
          state: result.data.address.state,
          pincode: result.data.address.postcode,
          fullAddress : result.data.display_name
        }))
      } catch (error) {
        console.log(error)
      }
    }
    fetchAddress()
  }, [position])


  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords
        // console.log(pos)
        setPosition([latitude, longitude])
      }, (err) => { console.log(`Location Error : ${err}`) },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout : 10000
        })
    }
  }

  const handleCod = async () => {
    if (!position) {
      return null;
    }
    try {
      const result = await axios.post("/api/user/order", {
        userId: userData?._id,
        items: cartData.map(item => (
          {
            grocery: item._id,
            name: item.name,
            price: item.price,
            unit:item.unit,
            quantity:item.quantity,
           image : item.image
          }
        )),
        totalAmount: finalTotal,
        address: {
          fullName: address.fullName,
          mobile: address.mobile,
          city: address.city,
          state: address.state,
          fullAddress: address.fullAddress,
          pincode: address.pincode,
          latitude: position[0],
          longitude : position[1]
        },
        paymentMethod
      })
     //console.log(result.data)
     navigate.push("/user/order-success")
    } catch (error) {
      console.log(error)
    }
  }

  const handleOnlinePayment = async () => {
    if (!position) {
      return null;
    }
    try {
          console.log("Cart Data:", cartData)
          console.log("Subtotal:", subTotal)
          console.log("Delivery Fee:", deliveryFee)
          console.log("Final Total:", finalTotal)
      const result = await axios.post("/api/user/payment", {
        userId: userData?._id,
        items: cartData.map(item => (
          {
            grocery: item._id,
            name: item.name,
            price: item.price,
            unit:item.unit,
            quantity:item.quantity,
           image : item.image
          }
        )),
        totalAmount: finalTotal,
        address: {
          fullName: address.fullName,
          mobile: address.mobile,
          city: address.city,
          state: address.state,
          fullAddress: address.fullAddress,
          pincode: address.pincode,
          latitude: position[0],
          longitude : position[1]
        },
        paymentMethod 
      })
      window.location.href = result.data.url
    } catch (error) {
      console.log(error)
    }
  }
      
  return (
    <div className ='w-[92%] md:w-[80%] mx-auto py-10 relative'>
      <motion.button
        whileTap={{ scale: 0.97 }}
        className='absolute left-0 top-2 flex items-center gap-2 text-green-700 hover:text-green-800 font-semibold cursor-pointer'
        onClick = {()=>navigate.push("/user/cart")}
      >
        <ArrowLeft size={16} />
        <span>Back to cart</span>
      </motion.button>

      <motion.h1
        initial={{ opacity: 0 , y:10 }}
        animate={{ opacity: 1 , y:0}}
        transition={{ duration: 0.3 }}
        className = 'text-3xl md:text-4xl font-bold text-green-700 text-center mb-10'
      >
        Checkout
      </motion.h1>

      <div className='grid md:grid-cols-2 gap-8'>
        <motion.div
          initial={{ opacity: 0 , x:-20 }}
          animate={{ opacity: 1 , x:0}}
          transition={{ duration: 0.3 }}
          className = 'bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100'
        >
          <h2 className='text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2 '>
            <MapPin className='text-green-700'/> Delivery Address
          </h2>
          <div className = 'space-y-4'>
            <div className = 'relative'>
              <User className='absolute left-3 top-3 text-green-600' size={18} />
              <input type='text' value={address.fullName} onChange={(e) => setAddress((prev)=>({...prev,fullName:e.target.value}))}
              className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' />
            </div>
            <div className = 'relative'>
              <Phone className='absolute left-3 top-3 text-green-600' size={18} />
              <input type='text' value={address.mobile} onChange={(e) => setAddress((prev)=>({...prev,mobile:e.target.value}))}
              className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' />
            </div>
            <div className = 'relative'>
              <Home className='absolute left-3 top-3 text-green-600' size={18} />
              <input type='text' value={address.fullAddress} onChange={(e) =>setAddress((prev)=>({...prev,fullAddress:e.target.value})) }
              className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' placeholder = 'Full Address' />
            </div>
            <div className = 'grid grid-cols-3 gap-3'>
              <div className = 'relative'>
                <BuildingComplex  className='absolute left-3 top-3 text-green-600' size={18} />
                <input type='text' value={address.city} onChange={(e) =>setAddress((prev)=>({...prev,city:e.target.value}))}
                className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' placeholder = 'City' />
              </div>
              <div className = 'relative'>
                <Landmark className='absolute left-3 top-3 text-green-600' size={18} />
                <input type='text' value={address.state} onChange={(e) => setAddress((prev)=>({...prev,state:e.target.value}))}
                className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' placeholder = 'State' />
              </div>
              <div className = 'relative'>
                <MapPinHouse className='absolute left-3 top-3 text-green-600' size={18} />
                <input type='text' value={address.pincode} onChange={(e) => setAddress((prev)=>({...prev,pincode:e.target.value})) }
                className = 'pl-10 w-full border rounded-lg  p-3 text-sm bg-gray-50' placeholder = 'PinCode' />
              </div>
            </div>
            <div className = 'flex gap-2 mt-3'>
              <input type='text' placeholder='Search city or area...'
                className='flex-1 border rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none'
                value={searchQuery}
                onChange = {(e)=>setSearchQuery(e.target.value)}
              />
              <button className='bg-green-600 text-white px-5 rounded-lg hover:bg-green-700 transition-all font-medium'
                onClick = {handleSearchQuery}
              >
                {searchLoading ? <Loader2 className='animate-spin' size={16} /> : "Search"}
              </button>
            </div>
            
            <div className = 'relative mt-6 h-82.5 rounded-xl overflow-hidden border border-gray-200 shadow-inner '>
              {position &&
                <MapContainer center={position as LatLngExpression} zoom={13} scrollWheelZoom={true}
                  className = 'w-full h-full'
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <DraggableMarker/>
                </MapContainer>
              }
              <motion.button
                whileTap={{ scale: 0.93 }}
                className='absolute bottom-4 right-4 bg-green-600 text-white shadow-lg rounded-full p-3 hover:bg-green-700 transition-all flex items-center justify-center z-999'
                onClick = {handleCurrentLocation}
              >
                <LocateFixed/>
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 , x:20 }}
          animate={{ opacity: 1 , x:0}}
          transition={{ duration: 0.3 }} 
          className = 'bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 h-fit'
        >
          <h2 className='text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2'>
            <CreditCard className='text-green-600' />
            Payment Method
          </h2>
          <div className='space-y-4 mb-6'> 
            <button className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
              paymentMethod === "online" ? "border-green-600 bg-green-50 shadow-sm" : "hover:bg-gray-50"
              }`} onClick = {()=>setPaymentMethod("online")}>
              <CreditCardIcon className='text-green-600' />
              <span className = 'font-medium text-gray-700'>Pay Online (stripe)</span>
            </button>
            <button className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
              paymentMethod === "cod" ? "border-green-600 bg-green-50 shadow-sm" : "hover:bg-gray-50"
              }`} onClick = {()=>setPaymentMethod("cod")}>
              <Truck className='text-green-600' />
              <span className = 'font-medium text-gray-700'>Cash on Delivery</span>
            </button>
          </div>

          <div className = 'border-t pt-4 text-gray-700 space-y-2 text-sm sm:text-base'>
             <div className='flex justify-between'>
              <span className = 'font-semibold'>Subtotal</span>
              <span className = 'font-semibold text-green-600'>₹{subTotal}</span>
             </div>
             <div className='flex justify-between'>
              <span className = 'font-semibold'>Delivery Fee</span>
              <span className='font-semibold text-green-600'>₹{deliveryFee}</span>
             </div>
              <div className='flex justify-between font-bold text-lg border-t pt-3'>
                <span>Final Total</span>
                <span className = 'font-semibold text-green-600'>₹{finalTotal}</span>
              </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.93 }}
            className = 'w-full mt-6 bg-green-600 text-white py-3 rounded-full hover:bg-green-700 transition-all font-semibold cursor-pointer'
            onClick={() => {
              if (paymentMethod == "cod") {
                handleCod()
              } else {
                 handleOnlinePayment()
              }
            }}
          >
            {paymentMethod == "cod" ? "Place Order" : "Pay & Place Order"}
          </motion.button>
        </motion.div>
        
      </div>
     
    </div>
  )
}

export default Checkout