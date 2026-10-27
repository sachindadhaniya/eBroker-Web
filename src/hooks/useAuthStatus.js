import { useSelector } from "react-redux";

/**
 * Custom Hook to get the current authentication status based on the JWT token in Redux.
 * This hook provides a reactive boolean value that updates when the login state changes.
 *
 * @returns {boolean} True if the user is logged in (JWT token exists), false otherwise.
 */
export const useAuthStatus = () => {
  // Subscribe to jwtToken in the User slice; null-check to avoid "Cannot destructure property 'auth' of 'e' as it is undefined" during initial hydration
  const jwtToken = useSelector((state) => {
    // state.User can be undefined during initial hydration
    if (!state || !state.User) {
      return null;
    }
    return state.User.jwtToken;
  });

  // '!!' converts the token (string or undefined) into a boolean
  return !!jwtToken;
};
