import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// Mirrors useSSRSafeLocation: current_language is redux-persisted and rehydrated post-mount (pages/_app.js), so reading it synchronously like isRTL() does can flip false -> true right after hydration for RTL visitors; stay false until mounted.
export const useSSRSafeIsRTL = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const rtl = useSelector((state) => state.LanguageSettings?.current_language?.rtl);
  return hasMounted ? rtl === 1 : false;
};
