/**
 * Where to go after signing in. The address comes from the link itself, so
 * anything that is not a page of this site opens the Overview instead.
 */
export const safePath = (asked: string | null | undefined): string => {
  if (!asked || !asked.startsWith("/")) return "/";
  try {
    // read it as the browser would: it drops tabs, and "\" becomes "/"
    const { origin } = window.location;
    const url = new URL(asked, origin);
    const isOurs = url.origin === origin && !url.pathname.startsWith("//");
    if (!isOurs || url.pathname === "/login") return "/";

    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
};

/** The login page, which comes back to where the person is now. */
export const loginPath = () => {
  const { pathname, search, hash } = window.location;

  return `/login?redirect=${encodeURIComponent(pathname + search + hash)}`;
};
