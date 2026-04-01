import express from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
} from "../controllers/record.js";
import { isAuth, authorizeRoles } from "../middlewares/isAuth.js";
import { verifyCSRFToken } from "../config/csrfMiddleware.js";
import { rateLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

const readLimiter = rateLimiter({ windowMs: 60000, max: 60, prefix: "rl:rec:r" });
const writeLimiter = rateLimiter({ windowMs: 60000, max: 15, prefix: "rl:rec:w", message: "Too many write operations. Please slow down." });

router.use(isAuth);

router.get("/records", authorizeRoles("analyst", "admin"), readLimiter, getRecords);

router.post("/records", authorizeRoles("admin"), writeLimiter, verifyCSRFToken, createRecord);
router.put("/records/:id", authorizeRoles("admin"), writeLimiter, verifyCSRFToken, updateRecord);
router.delete("/records/:id", authorizeRoles("admin"), writeLimiter, verifyCSRFToken, deleteRecord);

export default router;
