import { describe, it, expect, vi } from "vitest";
import { authorizeRoles } from "../middlewares/isAuth.js";

describe("authorizeRoles middleware", () => {
  const mockRes = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  it("should call next() if user has an allowed role", () => {
    const middleware = authorizeRoles("analyst", "admin");
    const req = { user: { role: "admin" } };
    const res = mockRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should return 403 if user role is not in the allowed list", () => {
    const middleware = authorizeRoles("admin");
    const req = { user: { role: "viewer" } };
    const res = mockRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "You are not allowed for this activity",
    });
  });

  it("should allow analyst for analyst-permitted routes", () => {
    const middleware = authorizeRoles("analyst", "admin");
    const req = { user: { role: "analyst" } };
    const res = mockRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it("should block viewer from analyst routes", () => {
    const middleware = authorizeRoles("analyst", "admin");
    const req = { user: { role: "viewer" } };
    const res = mockRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("should work with a single role", () => {
    const middleware = authorizeRoles("admin");
    const req = { user: { role: "admin" } };
    const res = mockRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });
});
