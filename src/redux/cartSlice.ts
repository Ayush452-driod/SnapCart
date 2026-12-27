import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface IGrocery {
  _id: string;
  name: string;
  category: string;
  price: string;
  unit: string;
  quantity: number;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ICartSlice {
  cartData: IGrocery[];
  subTotal: number;
  deliveryFee: number;
  finalTotal: number;
}

const initialState: ICartSlice = {
  cartData: [],
  subTotal: 0,
  deliveryFee: 0,
  finalTotal: 0
};

const calculateTotals = (state: ICartSlice) => {
  state.subTotal = state.cartData.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  state.deliveryFee =
    state.cartData.length === 0
      ? 0
      : state.subTotal > 100
      ? 0
      : 40;

  state.finalTotal = state.subTotal + state.deliveryFee;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,

  reducers: {
    addToCart: (state, action: PayloadAction<IGrocery>) => {
      const existingItem = state.cartData.find(
        item => item._id === action.payload._id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.cartData.push({
          ...action.payload,
          quantity: 1
        });
      }

      calculateTotals(state);
    },

    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartData.find(
        item => item._id === action.payload
      );

      if (item) {
        item.quantity += 1;
      }

      calculateTotals(state);
    },

    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartData.find(
        item => item._id === action.payload
      );

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      } else {
        state.cartData = state.cartData.filter(
          item => item._id !== action.payload
        );
      }

      calculateTotals(state);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cartData = state.cartData.filter(
        item => item._id !== action.payload
      );

      calculateTotals(state);
    },

    clearCart: (state) => {
      state.cartData = [];
      calculateTotals(state);
    }
  }
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;