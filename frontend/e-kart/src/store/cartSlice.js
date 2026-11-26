import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], loaded: false }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => { state.items = action.payload?.items || []; state.loaded = true },
    clearCart: () => initialState,
  },
})

export const { setCart, clearCart } = cartSlice.actions
export default cartSlice.reducer
