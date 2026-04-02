import { describe, it, expect } from "vitest";
import {
  registerSchema,
  loginSchema,
  createUserSchema,
  updateUserSchema,
  createRecordSchema,
  updateRecordSchema,
} from "../config/zod.js";

// ─── registerSchema ─────────────────────────────────────
describe("registerSchema", () => {
  it("should pass with valid input", () => {
    const result = registerSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
      password: "securepass1",
    });
    expect(result.success).toBe(true);
  });

  it("should fail if name is too short", () => {
    const result = registerSchema.safeParse({
      name: "JD",
      email: "john@example.com",
      password: "securepass1",
    });
    expect(result.success).toBe(false);
    expect(result.error.issues[0].message).toContain("3 characters");
  });

  it("should fail with an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "John Doe",
      email: "not-an-email",
      password: "securepass1",
    });
    expect(result.success).toBe(false);
  });

  it("should fail if password is under 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("should fail with missing fields", () => {
    const result = registerSchema.safeParse({});
    expect(result.success).toBe(false);
    expect(result.error.issues.length).toBeGreaterThanOrEqual(3);
  });
});

// ─── loginSchema ────────────────────────────────────────
describe("loginSchema", () => {
  it("should pass with valid credentials", () => {
    const result = loginSchema.safeParse({
      email: "john@example.com",
      password: "securepass1",
    });
    expect(result.success).toBe(true);
  });

  it("should fail with missing email", () => {
    const result = loginSchema.safeParse({ password: "securepass1" });
    expect(result.success).toBe(false);
  });

  it("should fail with missing password", () => {
    const result = loginSchema.safeParse({ email: "john@example.com" });
    expect(result.success).toBe(false);
  });
});

// ─── createUserSchema (admin) ───────────────────────────
describe("createUserSchema", () => {
  it("should pass with all fields", () => {
    const result = createUserSchema.safeParse({
      name: "Analyst One",
      email: "analyst@example.com",
      password: "password123",
      role: "analyst",
    });
    expect(result.success).toBe(true);
    expect(result.data.role).toBe("analyst");
  });

  it("should default role to viewer if not provided", () => {
    const result = createUserSchema.safeParse({
      name: "Viewer User",
      email: "viewer@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
    expect(result.data.role).toBe("viewer");
  });

  it("should reject invalid role", () => {
    const result = createUserSchema.safeParse({
      name: "Bad Role",
      email: "bad@example.com",
      password: "password123",
      role: "superadmin",
    });
    expect(result.success).toBe(false);
  });
});

// ─── updateUserSchema (admin) ───────────────────────────
describe("updateUserSchema", () => {
  it("should pass with role only", () => {
    const result = updateUserSchema.safeParse({ role: "admin" });
    expect(result.success).toBe(true);
  });

  it("should pass with status only", () => {
    const result = updateUserSchema.safeParse({ status: "inactive" });
    expect(result.success).toBe(true);
  });

  it("should pass with empty object (partial update)", () => {
    const result = updateUserSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should reject invalid status value", () => {
    const result = updateUserSchema.safeParse({ status: "banned" });
    expect(result.success).toBe(false);
  });
});

// ─── createRecordSchema ─────────────────────────────────
describe("createRecordSchema", () => {
  it("should pass with valid record input", () => {
    const result = createRecordSchema.safeParse({
      amount: 5000,
      type: "income",
      category: "Salary",
      date: "2026-04-01",
      notes: "March salary",
    });
    expect(result.success).toBe(true);
  });

  it("should pass without notes (defaults to empty string)", () => {
    const result = createRecordSchema.safeParse({
      amount: 250,
      type: "expense",
      category: "Food",
      date: "2026-04-01",
    });
    expect(result.success).toBe(true);
    expect(result.data.notes).toBe("");
  });

  it("should fail with negative amount", () => {
    const result = createRecordSchema.safeParse({
      amount: -100,
      type: "expense",
      category: "Food",
      date: "2026-04-01",
    });
    expect(result.success).toBe(false);
    expect(result.error.issues[0].message).toContain("positive");
  });

  it("should fail with zero amount", () => {
    const result = createRecordSchema.safeParse({
      amount: 0,
      type: "expense",
      category: "Food",
      date: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });

  it("should fail with invalid type", () => {
    const result = createRecordSchema.safeParse({
      amount: 100,
      type: "refund",
      category: "Other",
      date: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });

  it("should fail with invalid date string", () => {
    const result = createRecordSchema.safeParse({
      amount: 100,
      type: "income",
      category: "Other",
      date: "not-a-date",
    });
    expect(result.success).toBe(false);
  });

  it("should fail if category is empty", () => {
    const result = createRecordSchema.safeParse({
      amount: 100,
      type: "income",
      category: "",
      date: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });

  it("should fail if notes exceed 500 characters", () => {
    const result = createRecordSchema.safeParse({
      amount: 100,
      type: "income",
      category: "Other",
      date: "2026-04-01",
      notes: "x".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

// ─── updateRecordSchema ─────────────────────────────────
describe("updateRecordSchema", () => {
  it("should pass with partial update (amount only)", () => {
    const result = updateRecordSchema.safeParse({ amount: 300 });
    expect(result.success).toBe(true);
  });

  it("should pass with empty object (no changes)", () => {
    const result = updateRecordSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should fail with negative amount", () => {
    const result = updateRecordSchema.safeParse({ amount: -50 });
    expect(result.success).toBe(false);
  });

  it("should fail with invalid type on partial update", () => {
    const result = updateRecordSchema.safeParse({ type: "loan" });
    expect(result.success).toBe(false);
  });
});
