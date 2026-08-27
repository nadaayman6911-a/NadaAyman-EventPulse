const asyncHandler = require("../../utils/asyncHandler");

describe("asyncHandler", () => {
  it("invokes the wrapped function with req, res, next", async () => {
    const req = {};
    const res = {};
    const next = jest.fn();

    const fn = jest.fn().mockResolvedValue();

    await asyncHandler(fn)(req, res, next);

    expect(fn).toHaveBeenCalledWith(req, res, next);
  });

  it("passes thrown/rejected errors to next()", async () => {
    const req = {};
    const res = {};
    const next = jest.fn();

    const error = new Error("Something broke");
    const fn = jest.fn().mockRejectedValue(error);

    await asyncHandler(fn)(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});