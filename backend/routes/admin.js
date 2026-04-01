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

// apply auth + admin check per-route (not router.use) to avoid blocking other routers
router.get("/admin/users", isAuth, authorizedAdmin, getAllUsers);
router.post("/admin/users", isAuth, authorizedAdmin, verifyCSRFToken, createUser);
router.put("/admin/users/:id", isAuth, authorizedAdmin, verifyCSRFToken, updateUser);
router.delete("/admin/users/:id", isAuth, authorizedAdmin, verifyCSRFToken, deleteUser);

export default router;
