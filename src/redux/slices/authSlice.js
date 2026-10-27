import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  data: null,
  loading: false,
  jwtToken: "",
  role: "user",
  activeTenant: {
    type: null, // 'builder' or 'agency'
    id: null,
    name: null,
    role: null // e.g. 'PRINCIPAL', 'SALES_MANAGER', 'AGENT'
  }
};

const authSlice = createSlice({
  name: "Auth",
  initialState,
  reducers: {
    setAuth: (state, action) => {
      state.data = action.payload.data;
      state.loading = false;
    },
    setLoading: (state, action) => {
      state.loading = action.payload.data;
    },
    setJWTToken: (state, action) => {
      state.jwtToken = action.payload.data;
    },
    updateUserProfile: (state, action) => {
      if (state.data) {
        state.data = {
          ...state.data,
          ...action.payload.data
        };
      }
    },
    logout: (state) => {
      state.data = null;
      state.loading = false;
      state.jwtToken = "";
      state.activeTenant = {
        type: null,
        id: null,
        name: null,
        role: null
      };
    },
    setRole: (state, action) => {
      state.role = action.payload.data;
    },
    setActiveTenant: (state, action) => {
      state.activeTenant = {
        ...state.activeTenant,
        ...action.payload
      };
    },
    clearActiveTenant: (state) => {
      state.activeTenant = {
        type: null,
        id: null,
        name: null,
        role: null
      };
    }
  },
});

export const { setAuth, setLoading, setJWTToken, updateUserProfile, logout, setRole, setActiveTenant, clearActiveTenant } = authSlice.actions;

export default authSlice.reducer;
