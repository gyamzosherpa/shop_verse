import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';

// ── Product Slice ──────────────────────────────────────────────────────────
export const fetchProducts = createAsyncThunk('products/fetch', async (params, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`/products?${query}`);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const fetchProduct = createAsyncThunk('products/fetchOne', async (idOrSlug, { rejectWithValue }) => {
  try { const res = await api.get(`/products/${idOrSlug}`); return res.data.product; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], current: null, pagination: null, loading: false, error: null },
  reducers: { clearCurrentProduct: (s) => { s.current = null; } },
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.loading = true; })
     .addCase(fetchProducts.fulfilled, (s, a) => {
       s.loading = false; s.items = a.payload.products; s.pagination = a.payload.pagination;
     })
     .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
     .addCase(fetchProduct.pending, (s) => { s.loading = true; })
     .addCase(fetchProduct.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
     .addCase(fetchProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});
export const { clearCurrentProduct } = productSlice.actions;
export const productReducer = productSlice.reducer;

// ── Order Slice ────────────────────────────────────────────────────────────
export const placeOrder = createAsyncThunk('orders/place', async (orderData, { rejectWithValue }) => {
  try { const res = await api.post('/orders', orderData); return res.data.order; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMine', async (_, { rejectWithValue }) => {
  try { const res = await api.get('/orders/myorders'); return res.data.orders; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: { list: [], current: null, loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(placeOrder.fulfilled, (s, a) => { s.current = a.payload; })
     .addCase(fetchMyOrders.fulfilled, (s, a) => { s.list = a.payload; });
  },
});
export const orderReducer = orderSlice.reducer;

// ── Wishlist Slice ─────────────────────────────────────────────────────────
export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId, { rejectWithValue }) => {
  try { const res = await api.post('/wishlist/toggle', { productId }); return { productId, inWishlist: res.data.inWishlist }; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { ids: [] },
  reducers: {
    setWishlist: (s, a) => { s.ids = a.payload.map(p => p._id || p); },
  },
  extraReducers: (b) => {
    b.addCase(toggleWishlist.fulfilled, (s, a) => {
      const { productId, inWishlist } = a.payload;
      if (inWishlist) s.ids.push(productId);
      else s.ids = s.ids.filter(id => id !== productId);
    });
  },
});
export const { setWishlist } = wishlistSlice.actions;
export const wishlistReducer = wishlistSlice.reducer;

// ── UI Slice ───────────────────────────────────────────────────────────────
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: localStorage.getItem('darkMode') === 'true',
    cartOpen: false,
    chatOpen: false,
  },
  reducers: {
    toggleDarkMode: (s) => {
      s.darkMode = !s.darkMode;
      localStorage.setItem('darkMode', s.darkMode);
      document.documentElement.classList.toggle('dark', s.darkMode);
    },
    setCartOpen: (s, a) => { s.cartOpen = a.payload; },
    setChatOpen: (s, a) => { s.chatOpen = a.payload; },
  },
});
export const { toggleDarkMode, setCartOpen, setChatOpen } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
