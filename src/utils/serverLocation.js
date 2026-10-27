// Reads the plain (non-httpOnly) user_location cookie mirrored client-side by LocationCookieSync, so getServerSideProps can prefetch homepage data with the user's saved location instead of always the unfiltered default. Never throws.
export const getLocationParamsFromCookie = (req) => {
  const raw = req.cookies?.user_location;
  if (!raw) return {};

  try {
    const { latitude, longitude, radius } = JSON.parse(raw);
    if (!latitude || !longitude) return {};
    return { latitude, longitude, radius: radius || "" };
  } catch {
    return {};
  }
};
