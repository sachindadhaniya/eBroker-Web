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
      } else if (action.payload?.data) {
        state.data = action.payload.data;
      }
    },
    logout: (state) => {
      state.data = null;
      state.loading = false;
      state.jwtToken = "";
      state.role = "user";
      state.activeTenant = {
        type: null,
        id: null,
        name: null,
        role: null
      };
    },
    setRole: (state, action) => {
      const raw = action.payload?.data !== undefined ? action.payload.data : action.payload;
      if (typeof raw === "string" && raw.trim()) {
        const val = raw.trim().toLowerCase();
        if (["user", "agent", "builder", "builder_team", "agency", "owner"].includes(val)) {
          state.role = val;
          return;
        }
        if (val === "developer") {
          state.role = "builder";
          return;
        }
      }
      state.role = "user";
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
