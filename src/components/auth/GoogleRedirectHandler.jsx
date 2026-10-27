"use client";

import { useTranslation } from "@/components/context/TranslationContext";
import { completeGoogleSignup } from "@/utils/googleAuth";
import FirebaseData from "@/utils/Firebase";
import { getRedirectResult } from "firebase/auth";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";

/**
 * Picks up the result of a signInWithRedirect() Google sign-in.
 *
 * signInWithRedirect fully navigates the browser away and back, so whatever
 * component triggered it (LoginModal's Google button) is gone by the time the
 * user returns. This component is mounted once at the app root and checks for
 * a pending redirect result on every load; if none, getRedirectResult()
 * resolves to null and this is a no-op.
 */
const GoogleRedirectHandler = () => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const router = useRouter();
  const { lang } = router?.query;
  const { authentication } = FirebaseData();
  const fcmToken = useSelector((state) => state.WebSetting?.fcmToken);
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    getRedirectResult(authentication)
      .then(async (result) => {
        if (!result?.user) return;

        const res = await completeGoogleSignup({
          firebaseUser: result.user,
          fcmToken,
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
          }).then((swalResult) => {
            if (swalResult.isConfirmed) {
              router.push(`/contact-us?lang=${lang}`);
            }
          });
        }
      })
      .catch((error) => {
        console.error(error);
      });
  }, [authentication, dispatch, fcmToken, lang, router, t]);

  return null;
};

export default GoogleRedirectHandler;
