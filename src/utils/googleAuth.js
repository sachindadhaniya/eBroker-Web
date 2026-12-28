import { userSignup } from "@/api/apiRoutes";
import { setAuth, setJWTToken } from "@/redux/slices/authSlice";
import { trackEvent } from "@/utils/analytics";
import toast from "react-hot-toast";

/**
 * Completes sign-in/sign-up against the app backend for an already-authenticated
 * Firebase Google user, and syncs the result into Redux.
 *
 * Shared by the "Continue with Google" button (LoginModal) and Google One Tap
 * (GoogleOneTap) so both entry points stay in sync.
 */
export const completeGoogleSignup = async ({ firebaseUser, fcmToken, dispatch, t }) => {
  const res = await userSignup({
    name: firebaseUser?.displayName,
    email: firebaseUser?.email,
    type: "0",
    auth_id: firebaseUser.uid,
    firebase_id_token: await firebaseUser.getIdToken(),
    profile: firebaseUser?.photoURL,
    fcm_id: fcmToken,
  });

  if (!res.error) {
    toast.success(t(res?.message));
    dispatch(setAuth({ data: res?.data }));
    dispatch(setJWTToken({ data: res?.token }));
    trackEvent("login", { method: "google" });
  }

  return res;
};
