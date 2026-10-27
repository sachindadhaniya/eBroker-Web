import { combineReducers } from "redux";
import webSettingSlice from "./slices/webSettingSlice";
import languageSlice from "./slices/languageSlice";
import countrySlice from "./slices/countrySlice";
import AuthSlice from "./slices/authSlice";
import propertyListFiltersReducer from "./slices/propertyListSlice";
import cacheDataReducer from "./slices/cacheSlice";
import locationReducer from "./slices/locationSlice";
import storiesReducer from "./slices/storiesSlice";
<<<<<<< HEAD
import countrySlice from "./slices/countrySlice";
=======
>>>>>>> stage/pre-merge-working-tree

export const rootReducer = combineReducers({
  WebSetting: webSettingSlice,
  LanguageSettings: languageSlice,
  CountrySettings: countrySlice,
  User: AuthSlice,
  propertyListFilters: propertyListFiltersReducer,
  cacheData: cacheDataReducer,
  location: locationReducer,
  stories: storiesReducer,
<<<<<<< HEAD
  CountrySettings: countrySlice,
=======
>>>>>>> stage/pre-merge-working-tree
});


