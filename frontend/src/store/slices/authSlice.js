import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/utils/api";

const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

export const login = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/login", data);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const googleLogin = createAsyncThunk(
  "auth/googleLogin",
  async (credential, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/google", { credential });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.put("/users/profile", data);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: user || null,
    token: token || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
    clearError: (state) => {
      state.error = null;
    },
    // Sync Redux state from localStorage (used after manual localStorage.setItem)
    syncFromStorage: (state) => {
      try {
        state.user = JSON.parse(localStorage.getItem("user")) || null;
        state.token = localStorage.getItem("token") || null;
      } catch {
        state.user = null;
        state.token = null;
      }
    },
  },
  extraReducers: (builder) => {
    const handle = (thunk) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.loading = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.loading = false;
          s.user = a.payload.user;
          s.token = a.payload.token;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.loading = false;
          s.error = a.payload;
        });
    };
    [login, googleLogin].forEach(handle);
    builder.addCase(updateProfile.fulfilled, (s, a) => {
      s.user = a.payload.user;
    });
  },
});

export const { logout, clearError, syncFromStorage } = authSlice.actions;
export default authSlice.reducer;
