import express from "express";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/admin.js";
import { isAuth, authorizedAdmin } from "../middlewares/isAuth.js";
import { verifyCSRFToken } from "../config/csrfMiddleware.js";

const router = express.Router();

// all admin routes require auth + admin role
router.use(isAuth, authorizedAdmin);

router.get("/admin/users", getAllUsers);
router.post("/admin/users", verifyCSRFToken, createUser);
router.put("/admin/users/:id", verifyCSRFToken, updateUser);
router.delete("/admin/users/:id", verifyCSRFToken, deleteUser);

export default router;
