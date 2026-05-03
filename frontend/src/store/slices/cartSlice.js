import { createSlice } from '@reduxjs/toolkit';

const saved = JSON.parse(localStorage.getItem('cart')) || { items: [] };

const save = (state) => {
  localStorage.setItem('cart', JSON.stringify({ items: state.items }));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: saved.items },
  reducers: {
    addToCart: (state, { payload }) => {
      const existing = state.items.find(i => i._id === payload._id);
      if (existing) {
        existing.qty = Math.min(existing.qty + (payload.qty || 1), payload.stock);
      } else {
        state.items.push({ ...payload, qty: payload.qty || 1 });
      }
      save(state);
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter(i => i._id !== payload);
      save(state);
    },
    updateQty: (state, { payload: { id, qty } }) => {
      const item = state.items.find(i => i._id === id);
      if (item) { item.qty = qty; save(state); }
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cart');
    },
  },
});

// Selectors
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.qty, 0);

export const { addToCart, removeFromCart, updateQty, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
