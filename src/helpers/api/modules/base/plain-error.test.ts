import { ERROR_TEXT, plainError } from "./plain-error";

describe("plainError", () => {
  it.each([
    "Request failed with status code 401",
    "timeout of 30000ms exceeded",
    "E11000 duplicate key error",
    undefined,
    ["not", "text"],
  ])("never shows technical text: %s", (message) => {
    expect(plainError({ status: 400, message })).toBe(ERROR_TEXT.request);
  });

  it("keeps a sentence our API wrote for people", () => {
    const message = "insufficient wallet balance";

    expect(plainError({ status: 400, message })).toBe(message);
  });

  it.each([
    [401, "Unauthorized", ERROR_TEXT.session],
    [403, "Forbidden resource", ERROR_TEXT.access],
    [404, "Cannot GET /x", ERROR_TEXT.notFound],
    [429, "anything", ERROR_TEXT.throttled],
    [500, "anything", ERROR_TEXT.server],
    [0, "Network Error", ERROR_TEXT.offline],
  ])("explains a %d", (status, message, words) => {
    expect(plainError({ status, message })).toBe(words);
  });

  it.each([0, 502, 504])(
    "does not invite a second try when a change got no answer: %d",
    (status) => {
      expect(plainError({ status, method: "post" })).toBe(ERROR_TEXT.unclear);
    }
  );
});
