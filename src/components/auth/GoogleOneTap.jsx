"use client";

import { useTranslation } from "@/components/context/TranslationContext";
import { completeGoogleSignup } from "@/utils/googleAuth";
import FirebaseData from "@/utils/Firebase";
import { handleFirebaseAuthError } from "@/utils/helperFunction";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import Script from "next/script";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";

/**
 * Google One Tap — the auto-appearing Google Identity Services prompt,
 * distinct from the "Continue with Google" button in LoginModal (which
 * uses Firebase's signInWithPopup and only fires on click).
 *
 * Mounted on the homepage only. Renders no visible UI itself; it just
 * loads the GSI script and drives window.google.accounts.id.
 */
const GoogleOneTap = () => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const router = useRouter();
  const { lang } = router?.query;
  const { authentication } = FirebaseData();

  const userData = useSelector((state) => state.User?.data);
  const fcmToken = useSelector((state) => state.WebSetting?.fcmToken);
  const settingsData = useSelector((state) => state.WebSetting?.data);
  const allowSocialLogin = settingsData?.social_login === "1";
  const rawClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientId = rawClientId && !/^x+$/i.test(rawClientId.trim()) && rawClientId.includes(".apps.googleusercontent.com")
    ? rawClientId.trim()
    : "";

  const initializedRef = useRef(false);
  // google.accounts.id.initialize() registers this callback once (see initializedRef below);
  // fcmToken often isn't in Redux yet at that point (Header's FCM fetch is async and delayed),
  // so the callback must read the latest value via ref instead of closing over the stale one.
  const fcmTokenRef = useRef(fcmToken);
  useEffect(() => {
    fcmTokenRef.current = fcmToken;
  }, [fcmToken]);

  const handleCredentialResponse = async (response) => {
    try {
      const credential = GoogleAuthProvider.credential(response?.credential);
      const result = await signInWithCredential(authentication, credential);

      const res = await completeGoogleSignup({
        firebaseUser: result?.user,
        fcmToken: fcmTokenRef.current,
        dispatch,
        t,
      });

      if (res?.error && res?.key === "accountDeactivated") {
        Swal.fire({
          title: t("oops"),
          text: t("accountDeactivatedByAdmin"),
          icon: "warning",
          showCancelButton: false,
          customClass: {
            confirmButton: "Swal-confirm-buttons",
            cancelButton: "Swal-cancel-buttons",
          },
          confirmButtonText: t("ok"),
        }).then((result) => {
          if (result.isConfirmed) {
            router.push(`/contact-us?lang=${lang}`);
          }
        });
      }
    } catch (error) {
      console.error(error);
      toast.error(handleFirebaseAuthError(error?.code, t) || t("somethingWentWrong"));
    }
  };

  const handleScriptLoad = () => {
    if (initializedRef.current || !clientId || userData || !allowSocialLogin) return;
    if (!window.google?.accounts?.id) return;

    initializedRef.current = true;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });
    window.google.accounts.id.prompt();
  };

  useEffect(() => {
    if (userData && window.google?.accounts?.id) {
      window.google.accounts.id.cancel();
    }
  }, [userData]);

  if (userData || !clientId || !allowSocialLogin) return null;

  return (
    <Script
      id="google-identity-services"
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={handleScriptLoad}
    />
  );
};

export default GoogleOneTap;
