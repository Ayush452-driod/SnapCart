'use client';

import React, { useState } from 'react';
import { IOrder } from '@/models/order.model';
import { motion } from 'motion/react';

import {
  CreditCard,
  Truck,
  MapPin,
  Package,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

import Image from 'next/image';

function UserOrderCard({ order }: { order: IOrder }) {

  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';

      case 'out of delivery':
        return 'bg-blue-100 text-blue-700 border-blue-300';

      case 'delivered':
        return 'bg-green-100 text-green-700 border-green-300';

      default:
        return 'bg-gray-100 text-gray-600 border-gray-300';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl border border-gray-100
                 shadow-md hover:shadow-lg transition-all
                 duration-300 overflow-hidden"
    >

      <div
        className="flex justify-between items-center gap-2
                   border-b border-gray-100 px-5 py-4
                   bg-linear-to-r from-green-50 to-white"
      >
        <div>
          <h3 className="text-base md:text-lg font-semibold text-gray-800">
            Order{' '}
            <span className="text-green-700 font-bold">
              #{order._id?.toString().slice(-6)}
            </span>
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString('en-IN')
              : ''}
          </p>
        </div>
        <div className="flex flex-wrap justify-end items-center gap-2">

          <span
            className={`px-3 py-1 text-xs font-semibold
                        rounded-full border ${
              order.isPaid
                ? 'bg-green-100 text-green-700 border-green-300'
                : 'bg-red-100 text-red-700 border-red-300'
            }`}
          >
            {order.isPaid ? 'Paid' : 'Unpaid'}
          </span>

          <span
            className={`px-3 py-1 text-xs font-semibold
                        border rounded-full
                        ${getStatusColor(order.status)}`}
          >
            {order.status}
          </span>

        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="flex items-center gap-2 text-gray-700 text-sm">

          {order.paymentMethod === 'cod' ? (
            <>
              <Truck size={16} className="text-green-600" />
              Cash On Delivery
            </>
          ) : (
            <>
              <CreditCard size={16} className="text-green-600" />
              Online Payment
            </>
          )}

        </div>

        <div className="flex items-center gap-2 text-gray-700 text-sm">
          <MapPin
            size={16}
            className="text-green-600 shrink-0"
          />
          <span className="truncate">
            {order.address.fullAddress}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-3">
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            aria-expanded={expanded}
            className="w-full flex justify-between items-center
                       text-sm font-medium text-green-700
                       hover:text-green-800 transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Package size={16} className="text-green-600" />

              {expanded
                ? 'Hide Order Items'
                : `View ${order.items.length} ${
                    order.items.length === 1 ? 'Item' : 'Items'
                  }`}
            </span>

            {expanded ? (
              <ChevronUp size={16} className="text-green-600" />
            ) : (
              <ChevronDown size={16} className="text-green-600" />
            )}
          </button>

          <motion.div
            initial={false}
            animate={{
              height: expanded ? 'auto' : 0,
              opacity: expanded ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-3">

              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center
                             bg-gray-50 rounded-xl px-3 py-2
                             hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">

                    <Image
                      src={item.image}
                      alt={item.name}
                      width={48}
                      height={48}
                      className="rounded-lg object-cover
                                 border border-gray-200"
                    />

                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {item.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {item.quantity} x {item.unit}
                      </p>
                    </div>

                  </div>

                  <p className="text-sm font-semibold text-gray-800">
                    ₹{Number(item.price) * item.quantity}
                  </p>

                </div>
              ))}

            </div>
          </motion.div>

        </div>
        <div
          className="border-t pt-3
                     flex justify-between items-center
                     text-sm font-semibold text-gray-800"
        >

          <div className="flex items-center gap-2 text-gray-700">
            <Truck size={16} className="text-green-600" />
              Delivery: <span className="text-green-700 font-semibold">{order.status}</span>
          </div>

          <div>
            Total:{' '}
            <span className="text-green-700 font-bold">
              ₹{order.totalAmount}
            </span>
          </div>

        </div>

      </div>
    </motion.div>
  );
}

export default UserOrderCard;