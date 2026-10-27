import { useSyncExternalStore } from "react";
import { getPersistor, isPersistorBootstrapped } from "@/redux/store";

// True once redux-persist has finished restoring localStorage into the store (persistor.getState().bootstrapped). Used by Layout to hold {children} unmounted until rehydration lands, so a persisted slice (LanguageSettings, User, ...) can never change value after the page underneath has already mounted and started fetching — see Layout.jsx's isPageNotReady. getSnapshot reads isPersistorBootstrapped(), which never creates the persistor, so it's safe during render; subscribe() only runs from React's own effect timing (useSyncExternalStore calls it post-commit), so getPersistor() here preserves the same post-hydration-commit guarantee pages/_app.js relies on — see src/redux/store.js:22-29.
const subscribe = (callback) => {
  const persistor = getPersistor();
  return persistor.subscribe(callback);
};

const getSnapshot = () => isPersistorBootstrapped();
const getServerSnapshot = () => false;

export const useHasRehydrated = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
