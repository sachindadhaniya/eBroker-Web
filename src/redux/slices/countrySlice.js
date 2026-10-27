import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  default_country: null, // The system default country from API
  active_country: null, // The currently active country (user selected or default)
  countries: [], // Available countries
  isCountryLoaded: false, // Track if country data is loaded completely
};

const countrySlice = createSlice({
  name: "CountrySettings",
  initialState,
  reducers: {
    setDefaultCountry: (state, action) => {
      state.default_country = action.payload.data;
    },
    setActiveCountry: (state, action) => {
      state.active_country = action.payload.data;
    },
    setCountries: (state, action) => {
      state.countries = action.payload.data;
    },
    setIsCountryLoaded: (state, action) => {
      state.isCountryLoaded = action.payload.data;
    },
  },
});

export const {
  setDefaultCountry,
  setActiveCountry,
  setCountries,
  setIsCountryLoaded,
} = countrySlice.actions;

export default countrySlice.reducer;
