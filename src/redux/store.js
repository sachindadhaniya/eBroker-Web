import { configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { rootReducer } from "./rootReducer";

const persistConfig = {
  key: "root",
  storage,
  // SSR builds re-derive language fresh every request (see Layout.jsx's fetchLanguageData); persisting it let a late REHYDRATE clobber the correct URL-resolved language back to a stale value. Static-export builds have no per-request server, so they still need this persisted.
  blacklist: process.env.NEXT_PUBLIC_SEO === "true" ? ["LanguageSettings"] : [],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});

// persistStore() (not persistReducer) is what reads localStorage and dispatches REHYDRATE. Calling it eagerly at module load raced the client's first hydration pass — REHYDRATE could land before React finished reconciling, so the first render already showed persisted data (e.g. webSettings) the SSR HTML never had, causing a hydration mismatch. getPersistor() defers that call until something explicitly asks for it (see pages/_app.js, from a useEffect so it only runs after the first commit).
let persistorInstance = null;
export const getPersistor = () => {
  if (!persistorInstance) {
    persistorInstance = persistStore(store);
  }
  return persistorInstance;
};

// Read-only check for useHasRehydrated's useSyncExternalStore snapshot: never creates the persistor (unlike getPersistor()), so it's safe to call during render. Before getPersistor() has been called by anything (e.g. the useEffect in pages/_app.js), this is always false rather than side-effectfully instantiating persistStore() from a render pass.
export const isPersistorBootstrapped = () =>
  Boolean(persistorInstance?.getState().bootstrapped);
