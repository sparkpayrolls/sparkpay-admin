import { loginPath, safePath } from "./safe-path";

describe("safePath", () => {
  it.each([
    "/companies/c1/hr-request",
    "/companies/c1/hr-request?from=email&x=1",
    "/hr-bills#april",
    "/",
  ])("keeps %s", (path) => {
    expect(safePath(path)).toBe(path);
  });

  it.each([
    "//other.site",
    "///other.site",
    "/\\other.site",
    "\\\\other.site",
    "/\t/other.site",
    "/.//other.site",
    "https://other.site",
    "data:text/html,x",
    "other.site",
    "/login?redirect=/login",
    "",
    null,
  ])("opens the Overview instead of %p", (path) => {
    expect(safePath(path)).toBe("/");
  });
});

it("comes back to the same page, with its query", () => {
  window.history.pushState({}, "", "/companies/c1/hr-request?a=1&b=2");
  const query = new URL(loginPath(), "http://localhost").searchParams;

  expect(safePath(query.get("redirect"))).toBe(
    "/companies/c1/hr-request?a=1&b=2"
  );
  window.history.pushState({}, "", "/");
});
