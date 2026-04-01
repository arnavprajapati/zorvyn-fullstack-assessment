import TryCatch from "../middlewares/TryCatch.js";
import { User } from "../models/User.js";
import { createUserSchema, updateUserSchema } from "../config/zod.js";
import sanitize from "mongo-sanitize";
import bcrypt from "bcrypt";
import { redisClient } from "../index.js";

export const getAllUsers = TryCatch(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });

  res.json({ users });
});

export const createUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);

  const validation = createUserSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError =
      validation.error.issues?.[0]?.message || "Validation failed";
    return res.status(400).json({ message: firstError });
  }

  const { name, email, password, role } = validation.data;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(400).json({ message: "User with this email already exists" });
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashPassword,
    role,
    status: "active",
  });

  res.status(201).json({
    message: "User created successfully",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

export const updateUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);

  const validation = updateUserSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError =
      validation.error.issues?.[0]?.message || "Validation failed";
    return res.status(400).json({ message: firstError });
  }

  const { role, status } = validation.data;

  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // prevent admin from modifying their own role/status
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: "You cannot modify your own account" });
  }

  if (role !== undefined) user.role = role;
  if (status !== undefined) user.status = status;

  await user.save();

  // clear redis cache so changes take effect immediately
  await redisClient.del(`user:${user._id}`);

  res.json({
    message: "User updated successfully",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

export const deleteUser = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // prevent admin from deleting themselves
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }

  await user.deleteOne();

  // clear redis cache
  await redisClient.del(`user:${user._id}`);

  res.json({ message: "User deleted successfully" });
});
